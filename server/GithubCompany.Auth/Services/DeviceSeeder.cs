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
        var fridgeType = await GetOrCreateDeviceType(db, "Fridge", "Smart refrigerator with temperature control", cancellationToken);
        var lightType = await GetOrCreateDeviceType(db, "Light", "Smart light with on/off control", cancellationToken);
        var conditionerType = await GetOrCreateDeviceType(db, "Conditioner", "Smart air conditioner with temperature and speed control", cancellationToken);

        var fridgeExists = await db.Devices.AnyAsync(d => d.DeviceTypeId == fridgeType.Id, cancellationToken);
        if (!fridgeExists)
        {
            db.Devices.Add(new Device
            {
                Id = Guid.NewGuid(),
                Name = "Office Kitchen Fridge",
                DeviceTypeId = fridgeType.Id,
                IsOnline = true,
                LastSeenAtUtc = DateTime.UtcNow,
                CreatedAtUtc = DateTime.UtcNow.AddDays(-30),
                Location = "Office Kitchen",
                MacAddress = "00:1A:2B:3C:4D:5E",
                SerialNumber = "FRIDGE-001",
                Temperature = 4.0,
                IsDoorOpen = false
            });
        }

        var lightsExist = await db.Devices.CountAsync(d => d.DeviceTypeId == lightType.Id, cancellationToken);
        if (lightsExist < 3)
        {
            var lightDevices = new[]
            {
                new Device
                {
                    Id = Guid.NewGuid(),
                    Name = "Office 1 Light",
                    DeviceTypeId = lightType.Id,
                    IsOnline = true,
                    LastSeenAtUtc = DateTime.UtcNow,
                    CreatedAtUtc = DateTime.UtcNow.AddDays(-20),
                    Location = "Office 1",
                    MacAddress = "00:1A:2B:3C:4D:5F",
                    SerialNumber = "LIGHT-001",
                    IsOn = true
                },
                new Device
                {
                    Id = Guid.NewGuid(),
                    Name = "Office 2 Light",
                    DeviceTypeId = lightType.Id,
                    IsOnline = true,
                    LastSeenAtUtc = DateTime.UtcNow.AddMinutes(-5),
                    CreatedAtUtc = DateTime.UtcNow.AddDays(-15),
                    Location = "Office 2",
                    MacAddress = "00:1A:2B:3C:4D:60",
                    SerialNumber = "LIGHT-002",
                    IsOn = true
                },
                new Device
                {
                    Id = Guid.NewGuid(),
                    Name = "Office 3 Light",
                    DeviceTypeId = lightType.Id,
                    IsOnline = false,
                    LastSeenAtUtc = DateTime.UtcNow.AddHours(-2),
                    CreatedAtUtc = DateTime.UtcNow.AddDays(-10),
                    Location = "Office 3",
                    MacAddress = "00:1A:2B:3C:4D:61",
                    SerialNumber = "LIGHT-003",
                    IsOn = false
                }
            };

            db.Devices.AddRange(lightDevices);
        }

        var conditionerExists = await db.Devices.AnyAsync(d => d.DeviceTypeId == conditionerType.Id, cancellationToken);
        if (!conditionerExists)
        {
            db.Devices.Add(new Device
            {
                Id = Guid.NewGuid(),
                Name = "Office AC",
                DeviceTypeId = conditionerType.Id,
                IsOnline = true,
                LastSeenAtUtc = DateTime.UtcNow,
                CreatedAtUtc = DateTime.UtcNow.AddDays(-25),
                Location = "Office",
                MacAddress = "00:1A:2B:3C:4D:62",
                SerialNumber = "AC-001",
                Temperature = 22.0,
                Speed = 3,
                Mode = "Cool",
                IsOn = true
            });
        }

        await db.SaveChangesAsync(cancellationToken);
    }

    private static async Task<DeviceType> GetOrCreateDeviceType(
        AuthDbContext db,
        string name,
        string description,
        CancellationToken cancellationToken)
    {
        var existing = await db.DeviceTypes
            .FirstOrDefaultAsync(dt => dt.Name == name, cancellationToken);

        if (existing is not null)
        {
            return existing;
        }

        var deviceType = new DeviceType
        {
            Id = Guid.NewGuid(),
            Name = name,
            Description = description
        };

        db.DeviceTypes.Add(deviceType);
        await db.SaveChangesAsync(cancellationToken);

        return deviceType;
    }
}
