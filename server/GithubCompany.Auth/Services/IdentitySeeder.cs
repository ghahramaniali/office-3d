using GithubCompany.Auth.Data;
using GithubCompany.Auth.Data.Entities;
using GithubCompany.Auth.Options;
using Microsoft.EntityFrameworkCore;

namespace GithubCompany.Auth.Services;

public static class IdentitySeeder
{
    public static async Task SeedAsync(
        AuthDbContext db,
        IConfiguration configuration,
        CancellationToken cancellationToken = default)
    {
        var options = configuration.GetSection(SeedOptions.SectionName).Get<SeedOptions>();
        if (options is not { Enabled: true })
        {
            return;
        }

        foreach (var seed in options.Users)
        {
            if (string.IsNullOrWhiteSpace(seed.Email) || string.IsNullOrWhiteSpace(seed.Password))
            {
                continue;
            }

            var email = seed.Email.Trim().ToLowerInvariant();
            var exists = await db.Users.AnyAsync(user => user.Email == email, cancellationToken);
            if (exists)
            {
                continue;
            }

            var role = UserRoles.TryNormalize(seed.Role, out var normalizedRole)
                ? normalizedRole
                : UserRoles.User;
            if (seed.IsMainAdmin)
            {
                role = UserRoles.Admin;
            }

            var name = string.IsNullOrWhiteSpace(seed.Name)
                ? $"{seed.FirstName} {seed.LastName}".Trim()
                : seed.Name.Trim();

            var user = new AppUser
            {
                Id = Guid.NewGuid(),
                Email = email,
                PasswordHash = PasswordHasher.Hash(seed.Password),
                Role = role,
                IsMainAdmin = seed.IsMainAdmin,
                CreatedAtUtc = DateTime.UtcNow,
            };
            UserMapper.ApplyName(user, string.IsNullOrWhiteSpace(name) ? email : name);

            var floors = UserRoles.IsAdmin(role)
                ? FloorSlugs.All
                : seed.FloorSlugs
                    .Select(slug => FloorSlugs.TryNormalize(slug, out var normalized) ? normalized : null)
                    .Where(slug => slug is not null)
                    .Cast<string>()
                    .Distinct(StringComparer.OrdinalIgnoreCase)
                    .ToArray();

            foreach (var slug in floors)
            {
                user.Floors.Add(new UserFloor
                {
                    UserId = user.Id,
                    FloorSlug = slug,
                });
            }

            db.Users.Add(user);
        }

        await db.SaveChangesAsync(cancellationToken);
    }
}
