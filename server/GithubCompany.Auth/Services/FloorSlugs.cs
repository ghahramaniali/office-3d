namespace GithubCompany.Auth.Services;

public static class FloorSlugs
{
    public const string Ground = "floor1";
    public const string First = "floor2";

    public static readonly string[] All = [Ground, First];

    private static readonly HashSet<string> Known = new(StringComparer.OrdinalIgnoreCase)
    {
        Ground,
        First,
    };

    public static bool TryNormalize(string? value, out string floorSlug)
    {
        floorSlug = "";
        if (string.IsNullOrWhiteSpace(value))
        {
            return false;
        }

        var normalized = value.Trim().ToLowerInvariant();
        if (!Known.Contains(normalized))
        {
            return false;
        }

        floorSlug = normalized;
        return true;
    }
}
