namespace GithubCompany.Auth.Data.Entities;

public sealed class UserFloor
{
    public Guid UserId { get; set; }

    public AppUser User { get; set; } = null!;

    public string FloorSlug { get; set; } = "";
}
