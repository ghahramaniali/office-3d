namespace GithubCompany.Auth.Data.Entities;

public sealed class MeshDevice
{
    public Guid Id { get; set; }

    public string FloorSlug { get; set; } = "";

    public string MeshId { get; set; } = "";

    public Guid DeviceId { get; set; }

    public Device Device { get; set; } = null!;

    public DateTime CreatedAtUtc { get; set; }

    public DateTime UpdatedAtUtc { get; set; }
}
