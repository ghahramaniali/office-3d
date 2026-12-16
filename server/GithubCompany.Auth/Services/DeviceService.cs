using GithubCompany.Auth.Contracts;
using GithubCompany.Auth.Data;
using GithubCompany.Auth.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace GithubCompany.Auth.Services;

public sealed class DeviceService
{
    private readonly AuthDbContext _db;

    public DeviceService(AuthDbContext db)
    {
        _db = db;
    }

    public async Task<MeshDeviceResponse?> GetMeshDeviceAsync(Guid id, CancellationToken cancellationToken)
    {
        var meshDevice = await _db.MeshDevices
            .Include(md => md.Device)
            .Where(md => md.Id == id)
            .Select(md => new MeshDeviceResponse(
                md.Id,
                md.MeshId,
                md.DeviceId,
                md.Device.Name,
                md.CreatedAtUtc,
                md.UpdatedAtUtc))
            .FirstOrDefaultAsync(cancellationToken);

        return meshDevice;
    }

    public async Task<List<MeshDeviceResponse>> GetAllMeshDevicesAsync(CancellationToken cancellationToken)
    {
        return await _db.MeshDevices
            .Include(md => md.Device)
            .Select(md => new MeshDeviceResponse(
                md.Id,
                md.MeshId,
                md.DeviceId,
                md.Device.Name,
                md.CreatedAtUtc,
                md.UpdatedAtUtc))
            .ToListAsync(cancellationToken);
    }

    public async Task<MeshDeviceResponse?> CreateMeshDeviceAsync(MeshDeviceRequest request, CancellationToken cancellationToken)
    {
        var deviceExists = await _db.Devices.AnyAsync(d => d.Id == request.DeviceId, cancellationToken);
        if (!deviceExists)
        {
            return null;
        }

        var meshDevice = new MeshDevice
        {
            Id = Guid.NewGuid(),
            MeshId = request.MeshId,
            DeviceId = request.DeviceId,
            CreatedAtUtc = DateTime.UtcNow,
            UpdatedAtUtc = DateTime.UtcNow
        };

        _db.MeshDevices.Add(meshDevice);
        await _db.SaveChangesAsync(cancellationToken);

        return await GetMeshDeviceAsync(meshDevice.Id, cancellationToken);
    }

    public async Task<MeshDeviceResponse?> UpdateMeshDeviceAsync(Guid id, MeshDeviceRequest request, CancellationToken cancellationToken)
    {
        var meshDevice = await _db.MeshDevices.FindAsync([id], cancellationToken);
        if (meshDevice is null)
        {
            return null;
        }

        var deviceExists = await _db.Devices.AnyAsync(d => d.Id == request.DeviceId, cancellationToken);
        if (!deviceExists)
        {
            return null;
        }

        meshDevice.MeshId = request.MeshId;
        meshDevice.DeviceId = request.DeviceId;
        meshDevice.UpdatedAtUtc = DateTime.UtcNow;

        await _db.SaveChangesAsync(cancellationToken);

        return await GetMeshDeviceAsync(id, cancellationToken);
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
}
