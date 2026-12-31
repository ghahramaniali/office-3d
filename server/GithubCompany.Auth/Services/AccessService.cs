using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using GithubCompany.Auth.Data;
using GithubCompany.Auth.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace GithubCompany.Auth.Services;

public sealed class AccessService
{
    private readonly AuthDbContext _db;

    public AccessService(AuthDbContext db)
    {
        _db = db;
    }

    public static Guid? UserId(ClaimsPrincipal principal)
    {
        var subject = principal.FindFirstValue(JwtRegisteredClaimNames.Sub);
        return Guid.TryParse(subject, out var userId) ? userId : null;
    }

    public Task<AppUser?> GetUserAsync(Guid userId, CancellationToken cancellationToken)
    {
        return _db.Users
            .Include(user => user.Floors)
            .SingleOrDefaultAsync(user => user.Id == userId, cancellationToken);
    }

    public static bool IsAdmin(AppUser user) => UserRoles.IsAdmin(user.Role) || user.IsMainAdmin;

    public static IReadOnlyList<string> AllowedFloors(AppUser user)
    {
        if (IsAdmin(user))
        {
            return FloorSlugs.All;
        }

        return user.Floors
            .Select(floor => floor.FloorSlug)
            .Where(slug => FloorSlugs.TryNormalize(slug, out _))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToArray();
    }

    public static bool CanAccessFloor(AppUser user, string floorSlug)
    {
        if (!FloorSlugs.TryNormalize(floorSlug, out var normalized))
        {
            return false;
        }

        return AllowedFloors(user).Contains(normalized, StringComparer.OrdinalIgnoreCase);
    }

    public async Task<bool> CanControlDeviceAsync(
        AppUser user,
        Guid deviceId,
        CancellationToken cancellationToken)
    {
        if (IsAdmin(user))
        {
            return true;
        }

        var floors = await _db.MeshDevices
            .Where(mesh => mesh.DeviceId == deviceId)
            .Select(mesh => mesh.FloorSlug)
            .Distinct()
            .ToListAsync(cancellationToken);

        return floors.Any(floor => CanAccessFloor(user, floor));
    }
}
