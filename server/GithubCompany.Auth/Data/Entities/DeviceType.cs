namespace GithubCompany.Auth.Data.Entities;

public sealed class DeviceType
{
    public Guid Id { get; set; }

    public string Name { get; set; } = "";

    public string Description { get; set; } = "";

    public ICollection<Device> Devices { get; set; } = new List<Device>();
}
