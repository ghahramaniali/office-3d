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

            db.Users.Add(new AppUser
            {
                Id = Guid.NewGuid(),
                Email = email,
                PasswordHash = PasswordHasher.Hash(seed.Password),
                FirstName = seed.FirstName.Trim(),
                LastName = seed.LastName.Trim(),
                CreatedAtUtc = DateTime.UtcNow,
            });
        }

        await db.SaveChangesAsync(cancellationToken);
    }
}
