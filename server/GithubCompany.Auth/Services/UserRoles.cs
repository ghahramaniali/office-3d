namespace GithubCompany.Auth.Services;

public static class UserRoles
{
    public const string Admin = "Admin";
    public const string User = "User";

    public static bool IsAdmin(string? role) =>
        string.Equals(role, Admin, StringComparison.OrdinalIgnoreCase);

    public static bool TryNormalize(string? value, out string role)
    {
        role = User;
        if (string.IsNullOrWhiteSpace(value))
        {
            return false;
        }

        if (value.Equals(Admin, StringComparison.OrdinalIgnoreCase))
        {
            role = Admin;
            return true;
        }

        if (value.Equals(User, StringComparison.OrdinalIgnoreCase))
        {
            role = User;
            return true;
        }

        return false;
    }
}
