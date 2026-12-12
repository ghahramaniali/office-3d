using GithubCompany.Auth.Contracts;
using GithubCompany.Auth.Data;
using GithubCompany.Auth.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace GithubCompany.Auth.Services;

public sealed class AuthService
{
    private readonly AuthDbContext _db;
    private readonly TokenService _tokens;

    public AuthService(AuthDbContext db, TokenService tokens)
    {
        _db = db;
        _tokens = tokens;
    }

    public async Task<AuthResponse?> LoginAsync(
        string email,
        string password,
        CancellationToken cancellationToken)
    {
        var normalized = email.Trim().ToLowerInvariant();
        var user = await _db.Users
            .SingleOrDefaultAsync(entry => entry.Email == normalized, cancellationToken);

        if (user is null || !PasswordHasher.Verify(password, user.PasswordHash))
        {
            return null;
        }

        return await IssueSessionAsync(user, cancellationToken);
    }

    public async Task<AuthResponse?> RefreshAsync(
        string refreshToken,
        CancellationToken cancellationToken)
    {
        var hash = TokenService.Hash(refreshToken);
        var stored = await _db.RefreshTokens
            .Include(token => token.User)
            .SingleOrDefaultAsync(token => token.TokenHash == hash, cancellationToken);

        if (stored is null)
        {
            return null;
        }

        if (stored.RevokedAtUtc is not null)
        {
            await RevokeActiveAsync(stored.UserId, cancellationToken);
            return null;
        }

        if (stored.ExpiresAtUtc <= DateTime.UtcNow)
        {
            return null;
        }

        var replacement = _tokens.IssueRefreshToken(stored.UserId, out var rawToken);
        stored.RevokedAtUtc = DateTime.UtcNow;
        stored.ReplacedByHash = replacement.TokenHash;
        _db.RefreshTokens.Add(replacement);
        await _db.SaveChangesAsync(cancellationToken);

        return CreateResponse(stored.User, rawToken);
    }

    public async Task LogoutAsync(
        Guid userId,
        string? refreshToken,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(refreshToken))
        {
            await RevokeActiveAsync(userId, cancellationToken);
            return;
        }

        var hash = TokenService.Hash(refreshToken);
        var stored = await _db.RefreshTokens.SingleOrDefaultAsync(
            token => token.TokenHash == hash && token.UserId == userId,
            cancellationToken);

        if (stored is null || stored.RevokedAtUtc is not null)
        {
            return;
        }

        stored.RevokedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync(cancellationToken);
    }

    public Task<UserResponse?> GetUserAsync(Guid userId, CancellationToken cancellationToken)
    {
        return _db.Users
            .Where(user => user.Id == userId)
            .Select(user => new UserResponse(user.Id, user.Email, user.FirstName, user.LastName))
            .SingleOrDefaultAsync(cancellationToken);
    }

    private async Task<AuthResponse> IssueSessionAsync(AppUser user, CancellationToken cancellationToken)
    {
        var refresh = _tokens.IssueRefreshToken(user.Id, out var rawToken);
        _db.RefreshTokens.Add(refresh);
        await _db.SaveChangesAsync(cancellationToken);
        return CreateResponse(user, rawToken);
    }

    private AuthResponse CreateResponse(AppUser user, string refreshToken)
    {
        return new AuthResponse(
            _tokens.CreateAccessToken(user),
            refreshToken,
            _tokens.AccessTokenSeconds,
            new UserResponse(user.Id, user.Email, user.FirstName, user.LastName));
    }

    private async Task RevokeActiveAsync(Guid userId, CancellationToken cancellationToken)
    {
        var now = DateTime.UtcNow;
        var active = await _db.RefreshTokens
            .Where(token => token.UserId == userId && token.RevokedAtUtc == null)
            .ToListAsync(cancellationToken);

        foreach (var token in active)
        {
            token.RevokedAtUtc = now;
        }

        if (active.Count > 0)
        {
            await _db.SaveChangesAsync(cancellationToken);
        }
    }
}
