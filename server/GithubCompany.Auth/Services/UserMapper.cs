using GithubCompany.Auth.Contracts;
using GithubCompany.Auth.Data.Entities;

namespace GithubCompany.Auth.Services;

public static class UserMapper
{
    public static UserResponse ToResponse(AppUser user)
    {
        var floors = UserRoles.IsAdmin(user.Role)
            ? FloorSlugs.All
            : user.Floors
                .Select(floor => floor.FloorSlug)
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .OrderBy(slug => slug, StringComparer.Ordinal)
                .ToArray();

        var name = string.IsNullOrWhiteSpace(user.Name)
            ? $"{user.FirstName} {user.LastName}".Trim()
            : user.Name;

        return new UserResponse(
            user.Id,
            user.Email,
            name,
            user.FirstName,
            user.LastName,
            UserRoles.IsAdmin(user.Role) ? UserRoles.Admin : UserRoles.User,
            user.IsMainAdmin,
            floors);
    }

    public static void ApplyName(AppUser user, string name)
    {
        var trimmed = name.Trim();
        user.Name = trimmed;
        var parts = trimmed.Split(' ', 2, StringSplitOptions.RemoveEmptyEntries);
        user.FirstName = parts.ElementAtOrDefault(0) ?? trimmed;
        user.LastName = parts.ElementAtOrDefault(1) ?? "";
    }
}
