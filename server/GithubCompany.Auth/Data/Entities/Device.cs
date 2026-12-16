namespace GithubCompany.Auth.Data.Entities;

public sealed class Device
{
    public Guid Id { get; set; }

    public string Name { get; set; } = "";

    public Guid DeviceTypeId { get; set; }

    public DeviceType DeviceType { get; set; } = null!;

    public bool IsOnline { get; set; }

    public DateTime LastSeenAtUtc { get; set; }

    public DateTime CreatedAtUtc { get; set; }

    public string? Location { get; set; }

    public string? MacAddress { get; set; }

    public string? SerialNumber { get; set; }

    public int? Brightness { get; set; }

    public string? Color { get; set; }

    public bool? IsOn { get; set; }

    public double? Temperature { get; set; }

    public int? Speed { get; set; }

    public string? Mode { get; set; }

    public bool? IsDoorOpen { get; set; }
}
