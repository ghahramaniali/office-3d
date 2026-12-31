using GithubCompany.Auth.Contracts;
using GithubCompany.Auth.Data;
using GithubCompany.Auth.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace GithubCompany.Auth.Services;

public sealed class UserService
{
    private readonly AuthDbContext _db;

    public UserService(AuthDbContext db)
    {
        _db = db;
    }

    public async Task<List<UserResponse>> ListAsync(CancellationToken cancellationToken)
    {
        var users = await _db.Users
            .Include(user => user.Floors)
            .OrderByDescending(user => user.IsMainAdmin)
            .ThenBy(user => user.Name)
            .ThenBy(user => user.Email)
            .ToListAsync(cancellationToken);

        return users.Select(UserMapper.ToResponse).ToList();
    }

    public async Task<UserResponse?> GetAsync(Guid id, CancellationToken cancellationToken)
    {
        var user = await _db.Users
            .Include(entry => entry.Floors)
            .SingleOrDefaultAsync(entry => entry.Id == id, cancellationToken);

        return user is null ? null : UserMapper.ToResponse(user);
    }

    public async Task<(UserResponse? User, string? Error)> CreateAsync(
        CreateUserRequest request,
        CancellationToken cancellationToken)
    {
        var parsed = Parse(request.Name, request.Email, request.Role, request.FloorSlugs, request.Password, requirePassword: true);
        if (parsed.Error is not null)
        {
            return (null, parsed.Error);
        }

        var emailTaken = await _db.Users.AnyAsync(user => user.Email == parsed.Email, cancellationToken);
        if (emailTaken)
        {
            return (null, AuthText.EmailTaken);
        }

        var user = new AppUser
        {
            Id = Guid.NewGuid(),
            Email = parsed.Email,
            PasswordHash = PasswordHasher.Hash(parsed.Password!),
            Role = parsed.Role,
            IsMainAdmin = false,
            CreatedAtUtc = DateTime.UtcNow,
        };
        UserMapper.ApplyName(user, parsed.Name);
        ReplaceFloors(user, parsed.Floors);

        _db.Users.Add(user);
        await _db.SaveChangesAsync(cancellationToken);
        return (UserMapper.ToResponse(user), null);
    }

    public async Task<(UserResponse? User, string? Error)> UpdateAsync(
        Guid id,
        UpdateUserRequest request,
        CancellationToken cancellationToken)
    {
        var user = await _db.Users
            .Include(entry => entry.Floors)
            .SingleOrDefaultAsync(entry => entry.Id == id, cancellationToken);

        if (user is null)
        {
            return (null, AuthText.UserNotFound);
        }

        var parsed = Parse(
            request.Name,
            request.Email,
            request.Role,
            request.FloorSlugs,
            request.Password,
            requirePassword: false);
        if (parsed.Error is not null)
        {
            return (null, parsed.Error);
        }

        if (user.IsMainAdmin && (parsed.Role != UserRoles.Admin || !parsed.Floors.SequenceEqual(FloorSlugs.All)))
        {
            return (null, AuthText.MainAdminLocked);
        }

        var emailTaken = await _db.Users.AnyAsync(
            entry => entry.Email == parsed.Email && entry.Id != id,
            cancellationToken);
        if (emailTaken)
        {
            return (null, AuthText.EmailTaken);
        }

        UserMapper.ApplyName(user, parsed.Name);
        user.Email = parsed.Email;
        user.Role = user.IsMainAdmin ? UserRoles.Admin : parsed.Role;
        if (!string.IsNullOrWhiteSpace(parsed.Password))
        {
            user.PasswordHash = PasswordHasher.Hash(parsed.Password);
        }

        ReplaceFloors(user, user.IsMainAdmin ? FloorSlugs.All : parsed.Floors);
        await _db.SaveChangesAsync(cancellationToken);
        return (UserMapper.ToResponse(user), null);
    }

    private static ParsedUser Parse(
        string name,
        string email,
        string roleValue,
        IEnumerable<string>? floorSlugs,
        string? password,
        bool requirePassword)
    {
        var trimmedName = name.Trim();
        if (string.IsNullOrWhiteSpace(trimmedName))
        {
            return ParsedUser.Fail(AuthText.NameRequired);
        }

        var normalizedEmail = email.Trim().ToLowerInvariant();
        if (!UserRoles.TryNormalize(roleValue, out var role))
        {
            return ParsedUser.Fail(AuthText.InvalidRole);
        }

        if (requirePassword && string.IsNullOrWhiteSpace(password))
        {
            return ParsedUser.Fail(AuthText.PasswordRequired);
        }

        if (!string.IsNullOrWhiteSpace(password) && password.Length < 6)
        {
            return ParsedUser.Fail(AuthText.PasswordShort);
        }

        var floors = NormalizeFloors(role, floorSlugs);
        if (floors.Error is not null)
        {
            return ParsedUser.Fail(floors.Error);
        }

        return new ParsedUser(trimmedName, normalizedEmail, role, password, floors.Slugs, null);
    }

    private static (string[] Slugs, string? Error) NormalizeFloors(string role, IEnumerable<string>? floorSlugs)
    {
        if (UserRoles.IsAdmin(role))
        {
            return (FloorSlugs.All, null);
        }

        var slugs = new List<string>();
        foreach (var value in floorSlugs ?? [])
        {
            if (!FloorSlugs.TryNormalize(value, out var slug))
            {
                return ([], AuthText.InvalidFloor);
            }

            if (!slugs.Contains(slug, StringComparer.OrdinalIgnoreCase))
            {
                slugs.Add(slug);
            }
        }

        if (slugs.Count == 0)
        {
            return ([], AuthText.FloorRequired);
        }

        return (slugs.OrderBy(slug => slug, StringComparer.Ordinal).ToArray(), null);
    }

    private void ReplaceFloors(AppUser user, IReadOnlyList<string> floors)
    {
        if (user.Floors.Count > 0)
        {
            _db.UserFloors.RemoveRange(user.Floors);
            user.Floors.Clear();
        }

        foreach (var slug in floors)
        {
            user.Floors.Add(new UserFloor
            {
                UserId = user.Id,
                FloorSlug = slug,
            });
        }
    }

    private sealed record ParsedUser(
        string Name,
        string Email,
        string Role,
        string? Password,
        string[] Floors,
        string? Error)
    {
        public static ParsedUser Fail(string error) => new("", "", UserRoles.User, null, [], error);
    }
}
