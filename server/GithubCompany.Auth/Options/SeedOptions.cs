namespace GithubCompany.Auth.Options;

public sealed class SeedOptions
{
    public const string SectionName = "Seed";

    public bool Enabled { get; set; }

    public List<SeedUserOptions> Users { get; set; } = [];
}

public sealed class SeedUserOptions
{
    public string Email { get; set; } = "";

    public string Password { get; set; } = "";

    public string Name { get; set; } = "";

    public string FirstName { get; set; } = "";

    public string LastName { get; set; } = "";

    public string Role { get; set; } = "User";

    public bool IsMainAdmin { get; set; }

    public List<string> FloorSlugs { get; set; } = [];
}
