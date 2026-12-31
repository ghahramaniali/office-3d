using GithubCompany.Auth.Contracts;
using GithubCompany.Auth.Data;
using GithubCompany.Auth.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace GithubCompany.Auth.Services;

public sealed class DeviceService
{
    private static readonly HashSet<string> FanModes = new(StringComparer.OrdinalIgnoreCase)
    {
        "Low", "Medium", "High", "Auto",
    };

    private static readonly HashSet<string> FridgeModes = new(StringComparer.OrdinalIgnoreCase)
    {
        "Normal", "Eco", "SuperCool", "Vacation",
    };

    private readonly AuthDbContext _db;

    public DeviceService(AuthDbContext db)
    {
        _db = db;
    }

    public async Task<List<DeviceTypeResponse>> GetDeviceTypesAsync(CancellationToken cancellationToken)
    {
        return await _db.DeviceTypes
            .OrderBy(type => type.Name)
            .Select(type => new DeviceTypeResponse(type.Id, type.Name, type.Description))
            .ToListAsync(cancellationToken);
    }

    public async Task<List<DeviceResponse>> GetDevicesAsync(CancellationToken cancellationToken)
    {
        var devices = await _db.Devices
            .Include(device => device.DeviceType)
            .OrderBy(device => device.Name)
            .ToListAsync(cancellationToken);

        return devices.Select(MapDevice).ToList();
    }

    public async Task<DeviceResponse?> GetDeviceAsync(Guid id, CancellationToken cancellationToken)
    {
        var device = await _db.Devices
            .Include(item => item.DeviceType)
            .FirstOrDefaultAsync(item => item.Id == id, cancellationToken);

        return device is null ? null : MapDevice(device);
    }

    public async Task<(DeviceResponse? Device, string? Error)> UpdateDeviceStateAsync(
        Guid id,
        DeviceStateRequest request,
        CancellationToken cancellationToken)
    {
        var device = await _db.Devices
            .Include(item => item.DeviceType)
            .FirstOrDefaultAsync(item => item.Id == id, cancellationToken);

        if (device is null)
        {
            return (null, AuthText.DeviceNotFound);
        }

        var kind = DeviceKind(device.DeviceType.Name);

        if (request.IsOn is not null)
        {
            if (kind is not ("light" or "fan"))
            {
                return (null, AuthText.InvalidDeviceState);
            }

            device.IsOn = request.IsOn;
        }

        if (request.Temperature is not null)
        {
            if (kind == "fan")
            {
                if (request.Temperature is < 16 or > 30)
                {
                    return (null, AuthText.InvalidDeviceState);
                }
            }
            else if (kind == "fridge")
            {
                if (request.Temperature is < 1 or > 8)
                {
                    return (null, AuthText.InvalidDeviceState);
                }
            }
            else
            {
                return (null, AuthText.InvalidDeviceState);
            }

            device.Temperature = Math.Round(request.Temperature.Value, 1);
        }

        if (request.Mode is not null)
        {
            var mode = request.Mode.Trim();
            if (kind == "fan" && FanModes.Contains(mode))
            {
                device.Mode = CanonicalMode(FanModes, mode);
                device.Speed = device.Mode switch
                {
                    "Low" => 1,
                    "Medium" => 2,
                    "High" => 3,
                    _ => 4,
                };
            }
            else if (kind == "fridge" && FridgeModes.Contains(mode))
            {
                device.Mode = CanonicalMode(FridgeModes, mode);
            }
            else
            {
                return (null, AuthText.InvalidDeviceState);
            }
        }

        if (request.Speed is not null)
        {
            if (kind != "fan" || request.Speed is < 1 or > 4)
            {
                return (null, AuthText.InvalidDeviceState);
            }

            device.Speed = request.Speed;
        }

        if (request.IsDoorOpen is not null)
        {
            if (kind != "fridge")
            {
                return (null, AuthText.InvalidDeviceState);
            }

            device.IsDoorOpen = request.IsDoorOpen;
        }

        device.LastSeenAtUtc = DateTime.UtcNow;
        device.IsOnline = true;
        await _db.SaveChangesAsync(cancellationToken);

        return (MapDevice(device), null);
    }

    public async Task<MeshDeviceResponse?> GetMeshDeviceAsync(Guid id, CancellationToken cancellationToken)
    {
        return await _db.MeshDevices
            .Include(meshDevice => meshDevice.Device)
            .Where(meshDevice => meshDevice.Id == id)
            .Select(meshDevice => new MeshDeviceResponse(
                meshDevice.Id,
                meshDevice.FloorSlug,
                meshDevice.MeshId,
                meshDevice.DeviceId,
                meshDevice.Device.Name,
                meshDevice.CreatedAtUtc,
                meshDevice.UpdatedAtUtc))
            .FirstOrDefaultAsync(cancellationToken);
    }

    public async Task<MeshDeviceResponse?> GetMeshDeviceByMeshIdAsync(
        string floorSlug,
        string meshId,
        CancellationToken cancellationToken)
    {
        return await _db.MeshDevices
            .Include(meshDevice => meshDevice.Device)
            .Where(meshDevice => meshDevice.FloorSlug == floorSlug && meshDevice.MeshId == meshId)
            .Select(meshDevice => new MeshDeviceResponse(
                meshDevice.Id,
                meshDevice.FloorSlug,
                meshDevice.MeshId,
                meshDevice.DeviceId,
                meshDevice.Device.Name,
                meshDevice.CreatedAtUtc,
                meshDevice.UpdatedAtUtc))
            .FirstOrDefaultAsync(cancellationToken);
    }

    public async Task<List<MeshDeviceResponse>> GetAllMeshDevicesAsync(
        string? floorSlug,
        IReadOnlyCollection<string>? allowedFloors,
        CancellationToken cancellationToken)
    {
        var query = _db.MeshDevices
            .Include(meshDevice => meshDevice.Device)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(floorSlug))
        {
            query = query.Where(meshDevice => meshDevice.FloorSlug == floorSlug);
        }
        else if (allowedFloors is not null)
        {
            var floors = allowedFloors.ToList();
            query = query.Where(meshDevice => floors.Contains(meshDevice.FloorSlug));
        }

        return await query
            .OrderBy(meshDevice => meshDevice.FloorSlug)
            .ThenBy(meshDevice => meshDevice.MeshId)
            .Select(meshDevice => new MeshDeviceResponse(
                meshDevice.Id,
                meshDevice.FloorSlug,
                meshDevice.MeshId,
                meshDevice.DeviceId,
                meshDevice.Device.Name,
                meshDevice.CreatedAtUtc,
                meshDevice.UpdatedAtUtc))
            .ToListAsync(cancellationToken);
    }

    public async Task<(MeshDeviceResponse? MeshDevice, string? Error)> CreateMeshDeviceAsync(
        MeshDeviceRequest request,
        CancellationToken cancellationToken)
    {
        if (!FloorSlugs.TryNormalize(request.FloorSlug, out var floorSlug))
        {
            return (null, AuthText.InvalidFloor);
        }

        var meshId = request.MeshId.Trim();
        if (string.IsNullOrWhiteSpace(meshId))
        {
            return (null, AuthText.InvalidRequest);
        }

        var deviceExists = await _db.Devices.AnyAsync(device => device.Id == request.DeviceId, cancellationToken);
        if (!deviceExists)
        {
            return (null, AuthText.DeviceNotFound);
        }

        var meshTaken = await _db.MeshDevices.AnyAsync(
            meshDevice => meshDevice.FloorSlug == floorSlug && meshDevice.MeshId == meshId,
            cancellationToken);
        if (meshTaken)
        {
            return (null, AuthText.MeshAlreadyAssigned);
        }

        var meshDevice = new MeshDevice
        {
            Id = Guid.NewGuid(),
            FloorSlug = floorSlug,
            MeshId = meshId,
            DeviceId = request.DeviceId,
            CreatedAtUtc = DateTime.UtcNow,
            UpdatedAtUtc = DateTime.UtcNow,
        };

        _db.MeshDevices.Add(meshDevice);
        await _db.SaveChangesAsync(cancellationToken);

        return (await GetMeshDeviceAsync(meshDevice.Id, cancellationToken), null);
    }

    public async Task<(MeshDeviceResponse? MeshDevice, string? Error)> UpdateMeshDeviceAsync(
        Guid id,
        MeshDeviceRequest request,
        CancellationToken cancellationToken)
    {
        var meshDevice = await _db.MeshDevices.FindAsync([id], cancellationToken);
        if (meshDevice is null)
        {
            return (null, AuthText.MeshDeviceNotFound);
        }

        if (!FloorSlugs.TryNormalize(request.FloorSlug, out var floorSlug))
        {
            return (null, AuthText.InvalidFloor);
        }

        var meshId = request.MeshId.Trim();
        if (string.IsNullOrWhiteSpace(meshId))
        {
            return (null, AuthText.InvalidRequest);
        }

        var deviceExists = await _db.Devices.AnyAsync(device => device.Id == request.DeviceId, cancellationToken);
        if (!deviceExists)
        {
            return (null, AuthText.DeviceNotFound);
        }

        var meshTaken = await _db.MeshDevices.AnyAsync(
            item => item.FloorSlug == floorSlug && item.MeshId == meshId && item.Id != id,
            cancellationToken);
        if (meshTaken)
        {
            return (null, AuthText.MeshAlreadyAssigned);
        }

        meshDevice.FloorSlug = floorSlug;
        meshDevice.MeshId = meshId;
        meshDevice.DeviceId = request.DeviceId;
        meshDevice.UpdatedAtUtc = DateTime.UtcNow;

        await _db.SaveChangesAsync(cancellationToken);

        return (await GetMeshDeviceAsync(id, cancellationToken), null);
    }

    public async Task<bool> DeleteMeshDeviceAsync(Guid id, CancellationToken cancellationToken)
    {
        var meshDevice = await _db.MeshDevices.FindAsync([id], cancellationToken);
        if (meshDevice is null)
        {
            return false;
        }

        _db.MeshDevices.Remove(meshDevice);
        await _db.SaveChangesAsync(cancellationToken);

        return true;
    }

    public static string DeviceKind(string typeName)
    {
        if (typeName.Equals("Light", StringComparison.OrdinalIgnoreCase))
        {
            return "light";
        }

        if (typeName.Equals("Fridge", StringComparison.OrdinalIgnoreCase))
        {
            return "fridge";
        }

        if (typeName.Equals("Fan", StringComparison.OrdinalIgnoreCase)
            || typeName.Equals("Conditioner", StringComparison.OrdinalIgnoreCase))
        {
            return "fan";
        }

        return "unknown";
    }

    private static DeviceResponse MapDevice(Device device)
    {
        return new DeviceResponse(
            device.Id,
            device.Name,
            new DeviceTypeResponse(device.DeviceType.Id, device.DeviceType.Name, device.DeviceType.Description),
            device.IsOnline,
            device.LastSeenAtUtc,
            device.CreatedAtUtc,
            device.Location,
            device.MacAddress,
            device.SerialNumber,
            device.Brightness,
            device.Color,
            device.IsOn,
            device.Temperature,
            device.Speed,
            device.Mode,
            device.IsDoorOpen);
    }

    private static string CanonicalMode(HashSet<string> modes, string mode)
    {
        return modes.First(item => item.Equals(mode, StringComparison.OrdinalIgnoreCase));
    }
}
