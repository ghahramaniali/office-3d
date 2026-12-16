using GithubCompany.Auth.Contracts;
using GithubCompany.Auth.Data;
using GithubCompany.Auth.Data.Entities;
using GithubCompany.Auth.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GithubCompany.Auth.Controllers;

[ApiController]
[Route("api/devices")]
public sealed class DeviceController : ControllerBase
{
    private readonly DeviceService _deviceService;
    private readonly AuthDbContext _db;

    public DeviceController(DeviceService deviceService, AuthDbContext db)
    {
        _deviceService = deviceService;
        _db = db;
    }

    [HttpGet("types")]
    public async Task<ActionResult<List<DeviceTypeResponse>>> GetDeviceTypes(CancellationToken cancellationToken)
    {
        var types = await _db.DeviceTypes
            .Select(dt => new DeviceTypeResponse(dt.Id, dt.Name, dt.Description))
            .ToListAsync(cancellationToken);
        return Ok(types);
    }

    [HttpGet]
    public async Task<ActionResult<List<DeviceResponse>>> GetDevices(CancellationToken cancellationToken)
    {
        var devices = await _db.Devices
            .Include(d => d.DeviceType)
            .Select(d => new DeviceResponse(
                d.Id,
                d.Name,
                d.DeviceTypeId,
                d.DeviceType.Name,
                d.IsOnline,
                d.LastSeenAtUtc,
                d.CreatedAtUtc,
                d.Location,
                d.MacAddress,
                d.SerialNumber,
                d.Brightness,
                d.Color,
                d.IsOn,
                d.Temperature,
                d.Speed,
                d.Mode,
                d.IsDoorOpen))
            .ToListAsync(cancellationToken);
        return Ok(devices);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<DeviceResponse>> GetDevice(Guid id, CancellationToken cancellationToken)
    {
        var device = await _db.Devices
            .Include(d => d.DeviceType)
            .Where(d => d.Id == id)
            .Select(d => new DeviceResponse(
                d.Id,
                d.Name,
                d.DeviceTypeId,
                d.DeviceType.Name,
                d.IsOnline,
                d.LastSeenAtUtc,
                d.CreatedAtUtc,
                d.Location,
                d.MacAddress,
                d.SerialNumber,
                d.Brightness,
                d.Color,
                d.IsOn,
                d.Temperature,
                d.Speed,
                d.Mode,
                d.IsDoorOpen))
            .FirstOrDefaultAsync(cancellationToken);

        if (device is null)
        {
            return NotFound(new { message = "Device not found" });
        }

        return Ok(device);
    }

    [HttpGet("mesh")]
    public async Task<ActionResult<List<MeshDeviceResponse>>> GetAllMeshDevices(CancellationToken cancellationToken)
    {
        var meshDevices = await _deviceService.GetAllMeshDevicesAsync(cancellationToken);
        return Ok(meshDevices);
    }

    [HttpGet("mesh/{id}")]
    public async Task<ActionResult<MeshDeviceResponse>> GetMeshDevice(Guid id, CancellationToken cancellationToken)
    {
        var meshDevice = await _deviceService.GetMeshDeviceAsync(id, cancellationToken);
        if (meshDevice is null)
        {
            return NotFound(new { message = "Mesh device not found" });
        }

        return Ok(meshDevice);
    }

    [HttpPost("mesh")]
    public async Task<ActionResult<MeshDeviceResponse>> CreateMeshDevice(
        MeshDeviceRequest request,
        CancellationToken cancellationToken)
    {
        var meshDevice = await _deviceService.CreateMeshDeviceAsync(request, cancellationToken);
        if (meshDevice is null)
        {
            return BadRequest(new { message = "Device not found" });
        }

        return CreatedAtAction(nameof(GetMeshDevice), new { id = meshDevice.Id }, meshDevice);
    }

    [HttpPut("mesh/{id}")]
    public async Task<ActionResult<MeshDeviceResponse>> UpdateMeshDevice(
        Guid id,
        MeshDeviceRequest request,
        CancellationToken cancellationToken)
    {
        var meshDevice = await _deviceService.UpdateMeshDeviceAsync(id, request, cancellationToken);
        if (meshDevice is null)
        {
            return NotFound(new { message = "Mesh device not found" });
        }

        return Ok(meshDevice);
    }

    [HttpDelete("mesh/{id}")]
    public async Task<IActionResult> DeleteMeshDevice(Guid id, CancellationToken cancellationToken)
    {
        var deleted = await _deviceService.DeleteMeshDeviceAsync(id, cancellationToken);
        if (!deleted)
        {
            return NotFound(new { message = "Mesh device not found" });
        }

        return NoContent();
    }
}
