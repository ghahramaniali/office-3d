using System.ComponentModel.DataAnnotations;

namespace GithubCompany.Auth.Contracts;

public sealed record DeviceTypeResponse(
    Guid Id,
    string Name,
    string Description);

public sealed record DeviceResponse(
    Guid Id,
    string Name,
    DeviceTypeResponse DeviceType,
    bool IsOnline,
    DateTime LastSeenAtUtc,
    DateTime CreatedAtUtc,
    string? Location,
    string? MacAddress,
    string? SerialNumber,
    int? Brightness,
    string? Color,
    bool? IsOn,
    double? Temperature,
    int? Speed,
    string? Mode,
    bool? IsDoorOpen);

public sealed class DeviceStateRequest
{
    public bool? IsOn { get; set; }

    public double? Temperature { get; set; }

    public int? Speed { get; set; }

    [StringLength(20)]
    public string? Mode { get; set; }

    public bool? IsDoorOpen { get; set; }
}

public sealed class MeshDeviceRequest
{
    [Required]
    [StringLength(32)]
    public string FloorSlug { get; set; } = "";

    [Required]
    [StringLength(100)]
    public string MeshId { get; set; } = "";

    [Required]
    public Guid DeviceId { get; set; }
}

public sealed record MeshDeviceResponse(
    Guid Id,
    string FloorSlug,
    string MeshId,
    Guid DeviceId,
    string DeviceName,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc);
