using GithubCompany.Auth.Data;
using GithubCompany.Auth.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace GithubCompany.Auth.Services;

public static class DeviceSeeder
{
    public static async Task SeedAsync(
        AuthDbContext db,
        CancellationToken cancellationToken = default)
    {
        var fridgeType = await GetOrCreateDeviceType(db, "Fridge", "Smart refrigerator with temperature and mode control", cancellationToken);
        var lightType = await GetOrCreateDeviceType(db, "Light", "Smart light with on/off control", cancellationToken);
        var fanType = await GetOrCreateDeviceType(db, "Fan", "Smart fan with mode and temperature control", cancellationToken);
        var conditionerType = await GetOrCreateDeviceType(db, "Conditioner", "Smart air conditioner with fan-style mode and temperature control", cancellationToken);

        await EnsureFridge(db, fridgeType.Id, cancellationToken);
        await EnsureLights(db, lightType.Id, cancellationToken);
        await EnsureFans(db, fanType.Id, cancellationToken);
        await EnsureConditioner(db, conditionerType.Id, cancellationToken);

        await db.SaveChangesAsync(cancellationToken);
    }

    private static async Task EnsureFridge(
        AuthDbContext db,
        Guid fridgeTypeId,
        CancellationToken cancellationToken)
    {
        var fridge = await db.Devices.FirstOrDefaultAsync(device => device.DeviceTypeId == fridgeTypeId, cancellationToken);
        if (fridge is null)
        {
            db.Devices.Add(new Device
            {
                Id = Guid.NewGuid(),
                Name = "Office Kitchen Fridge",
                DeviceTypeId = fridgeTypeId,
                IsOnline = true,
                LastSeenAtUtc = DateTime.UtcNow,
                CreatedAtUtc = DateTime.UtcNow.AddDays(-30),
                Location = "Office Kitchen",
                MacAddress = "00:1A:2B:3C:4D:5E",
                SerialNumber = "FRIDGE-001",
                Temperature = 4.0,
                Mode = "Normal",
                IsDoorOpen = false,
            });
            return;
        }

        fridge.Mode ??= "Normal";
        fridge.Temperature ??= 4.0;
        fridge.IsDoorOpen ??= false;
    }

    private static async Task EnsureLights(
        AuthDbContext db,
        Guid lightTypeId,
        CancellationToken cancellationToken)
    {
        var lightsExist = await db.Devices.CountAsync(device => device.DeviceTypeId == lightTypeId, cancellationToken);
        if (lightsExist >= 3)
        {
            return;
        }

        var existingSerials = await db.Devices
            .Where(device => device.DeviceTypeId == lightTypeId)
            .Select(device => device.SerialNumber)
            .ToListAsync(cancellationToken);

        var lightDevices = new[]
        {
            CreateLight("Office 1 Light", lightTypeId, "Office 1", "00:1A:2B:3C:4D:5F", "LIGHT-001", true, true, -20),
            CreateLight("Office 2 Light", lightTypeId, "Office 2", "00:1A:2B:3C:4D:60", "LIGHT-002", true, true, -15),
            CreateLight("Office 3 Light", lightTypeId, "Office 3", "00:1A:2B:3C:4D:61", "LIGHT-003", false, false, -10),
        };

        foreach (var light in lightDevices)
        {
            if (existingSerials.Contains(light.SerialNumber))
            {
                continue;
            }

            db.Devices.Add(light);
        }
    }

    private static async Task EnsureFans(
        AuthDbContext db,
        Guid fanTypeId,
        CancellationToken cancellationToken)
    {
        var fansExist = await db.Devices.AnyAsync(device => device.DeviceTypeId == fanTypeId, cancellationToken);
        if (fansExist)
        {
            return;
        }

        db.Devices.AddRange(
            new Device
            {
                Id = Guid.NewGuid(),
                Name = "Office Ceiling Fan",
                DeviceTypeId = fanTypeId,
                IsOnline = true,
                LastSeenAtUtc = DateTime.UtcNow,
                CreatedAtUtc = DateTime.UtcNow.AddDays(-18),
                Location = "Open workspace",
                MacAddress = "00:1A:2B:3C:4D:70",
                SerialNumber = "FAN-001",
                IsOn = true,
                Speed = 2,
                Mode = "Medium",
                Temperature = 24.0,
            },
            new Device
            {
                Id = Guid.NewGuid(),
                Name = "Meeting Room Fan",
                DeviceTypeId = fanTypeId,
                IsOnline = true,
                LastSeenAtUtc = DateTime.UtcNow,
                CreatedAtUtc = DateTime.UtcNow.AddDays(-12),
                Location = "Meeting room",
                MacAddress = "00:1A:2B:3C:4D:71",
                SerialNumber = "FAN-002",
                IsOn = false,
                Speed = 1,
                Mode = "Low",
                Temperature = 23.0,
            });
    }

    private static async Task EnsureConditioner(
        AuthDbContext db,
        Guid conditionerTypeId,
        CancellationToken cancellationToken)
    {
        var conditioner = await db.Devices.FirstOrDefaultAsync(
            device => device.DeviceTypeId == conditionerTypeId,
            cancellationToken);

        if (conditioner is null)
        {
            db.Devices.Add(new Device
            {
                Id = Guid.NewGuid(),
                Name = "Office AC",
                DeviceTypeId = conditionerTypeId,
                IsOnline = true,
                LastSeenAtUtc = DateTime.UtcNow,
                CreatedAtUtc = DateTime.UtcNow.AddDays(-25),
                Location = "Office",
                MacAddress = "00:1A:2B:3C:4D:62",
                SerialNumber = "AC-001",
                Temperature = 22.0,
                Speed = 2,
                Mode = "Medium",
                IsOn = true,
            });
            return;
        }

        if (conditioner.Mode is null or "Cool" or "Heat" or "Fan")
        {
            conditioner.Mode = "Medium";
            conditioner.Speed = 2;
        }

        conditioner.Temperature ??= 22.0;
        conditioner.IsOn ??= true;
    }

    private static Device CreateLight(
        string name,
        Guid typeId,
        string location,
        string mac,
        string serial,
        bool online,
        bool isOn,
        int createdDaysAgo)
    {
        return new Device
        {
            Id = Guid.NewGuid(),
            Name = name,
            DeviceTypeId = typeId,
            IsOnline = online,
            LastSeenAtUtc = online ? DateTime.UtcNow : DateTime.UtcNow.AddHours(-2),
            CreatedAtUtc = DateTime.UtcNow.AddDays(createdDaysAgo),
            Location = location,
            MacAddress = mac,
            SerialNumber = serial,
            IsOn = isOn,
        };
    }

    private static async Task<DeviceType> GetOrCreateDeviceType(
        AuthDbContext db,
        string name,
        string description,
        CancellationToken cancellationToken)
    {
        var existing = await db.DeviceTypes
            .FirstOrDefaultAsync(deviceType => deviceType.Name == name, cancellationToken);

        if (existing is not null)
        {
            existing.Description = description;
            return existing;
        }

        var deviceType = new DeviceType
        {
            Id = Guid.NewGuid(),
            Name = name,
            Description = description,
        };

        db.DeviceTypes.Add(deviceType);
        await db.SaveChangesAsync(cancellationToken);

        return deviceType;
    }
}
