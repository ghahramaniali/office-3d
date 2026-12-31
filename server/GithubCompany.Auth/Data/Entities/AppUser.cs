namespace GithubCompany.Auth.Data.Entities;

public sealed class AppUser
{
    public Guid Id { get; set; }

    public string Email { get; set; } = "";

    public string PasswordHash { get; set; } = "";

    public string Name { get; set; } = "";

    public string FirstName { get; set; } = "";

    public string LastName { get; set; } = "";

    public string Role { get; set; } = "User";

    public bool IsMainAdmin { get; set; }

    public DateTime CreatedAtUtc { get; set; }

    public ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();

    public ICollection<UserFloor> Floors { get; set; } = new List<UserFloor>();
}
