using GithubCompany.Auth.Contracts;
using GithubCompany.Auth.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GithubCompany.Auth.Controllers;

[ApiController]
[Authorize]
[Route("api/devices")]
public sealed class DeviceController : ControllerBase
{
    private readonly DeviceService _deviceService;

    public DeviceController(DeviceService deviceService)
    {
        _deviceService = deviceService;
    }

    [HttpGet("types")]
    public async Task<ActionResult<List<DeviceTypeResponse>>> GetDeviceTypes(CancellationToken cancellationToken)
    {
        return Ok(await _deviceService.GetDeviceTypesAsync(cancellationToken));
    }

    [HttpGet]
    public async Task<ActionResult<List<DeviceResponse>>> GetDevices(CancellationToken cancellationToken)
    {
        return Ok(await _deviceService.GetDevicesAsync(cancellationToken));
    }

    [HttpGet("mesh")]
    public async Task<ActionResult<List<MeshDeviceResponse>>> GetAllMeshDevices(CancellationToken cancellationToken)
    {
        return Ok(await _deviceService.GetAllMeshDevicesAsync(cancellationToken));
    }

    [HttpGet("mesh/by-mesh/{meshId}")]
    public async Task<ActionResult<MeshDeviceResponse>> GetMeshDeviceByMeshId(
        string meshId,
        CancellationToken cancellationToken)
    {
        var meshDevice = await _deviceService.GetMeshDeviceByMeshIdAsync(meshId, cancellationToken);
        if (meshDevice is null)
        {
            return NotFound(new { message = AuthText.For(Request, AuthText.MeshDeviceNotFound) });
        }

        return Ok(meshDevice);
    }

    [HttpGet("mesh/{id:guid}")]
    public async Task<ActionResult<MeshDeviceResponse>> GetMeshDevice(Guid id, CancellationToken cancellationToken)
    {
        var meshDevice = await _deviceService.GetMeshDeviceAsync(id, cancellationToken);
        if (meshDevice is null)
        {
            return NotFound(new { message = AuthText.For(Request, AuthText.MeshDeviceNotFound) });
        }

        return Ok(meshDevice);
    }

    [HttpPost("mesh")]
    public async Task<ActionResult<MeshDeviceResponse>> CreateMeshDevice(
        MeshDeviceRequest request,
        CancellationToken cancellationToken)
    {
        var (meshDevice, error) = await _deviceService.CreateMeshDeviceAsync(request, cancellationToken);
        if (error is not null)
        {
            return MapMeshError(error);
        }

        return CreatedAtAction(nameof(GetMeshDevice), new { id = meshDevice!.Id }, meshDevice);
    }

    [HttpPut("mesh/{id:guid}")]
    public async Task<ActionResult<MeshDeviceResponse>> UpdateMeshDevice(
        Guid id,
        MeshDeviceRequest request,
        CancellationToken cancellationToken)
    {
        var (meshDevice, error) = await _deviceService.UpdateMeshDeviceAsync(id, request, cancellationToken);
        if (error is not null)
        {
            return MapMeshError(error);
        }

        return Ok(meshDevice);
    }

    [HttpDelete("mesh/{id:guid}")]
    public async Task<IActionResult> DeleteMeshDevice(Guid id, CancellationToken cancellationToken)
    {
        var deleted = await _deviceService.DeleteMeshDeviceAsync(id, cancellationToken);
        if (!deleted)
        {
            return NotFound(new { message = AuthText.For(Request, AuthText.MeshDeviceNotFound) });
        }

        return NoContent();
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<DeviceResponse>> GetDevice(Guid id, CancellationToken cancellationToken)
    {
        var device = await _deviceService.GetDeviceAsync(id, cancellationToken);
        if (device is null)
        {
            return NotFound(new { message = AuthText.For(Request, AuthText.DeviceNotFound) });
        }

        return Ok(device);
    }

    [HttpPatch("{id:guid}")]
    public async Task<ActionResult<DeviceResponse>> UpdateDeviceState(
        Guid id,
        DeviceStateRequest request,
        CancellationToken cancellationToken)
    {
        var (device, error) = await _deviceService.UpdateDeviceStateAsync(id, request, cancellationToken);
        if (error == AuthText.DeviceNotFound)
        {
            return NotFound(new { message = AuthText.For(Request, error) });
        }

        if (error is not null)
        {
            return BadRequest(new { message = AuthText.For(Request, error) });
        }

        return Ok(device);
    }

    private ActionResult MapMeshError(string error)
    {
        var message = AuthText.For(Request, error);
        return error switch
        {
            AuthText.DeviceNotFound or AuthText.MeshDeviceNotFound => NotFound(new { message }),
            AuthText.MeshAlreadyAssigned => Conflict(new { message }),
            _ => BadRequest(new { message }),
        };
    }
}
