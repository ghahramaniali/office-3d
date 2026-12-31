using GithubCompany.Auth.Contracts;
using GithubCompany.Auth.Data.Entities;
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
    private readonly AccessService _access;

    public DeviceController(DeviceService deviceService, AccessService access)
    {
        _deviceService = deviceService;
        _access = access;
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
    public async Task<ActionResult<List<MeshDeviceResponse>>> GetAllMeshDevices(
        [FromQuery] string? floorSlug,
        CancellationToken cancellationToken)
    {
        var user = await CurrentUserAsync(cancellationToken);
        if (user is null)
        {
            return SessionInvalid();
        }

        if (!string.IsNullOrWhiteSpace(floorSlug) && !FloorSlugs.TryNormalize(floorSlug, out floorSlug))
        {
            return BadRequest(new { message = AuthText.For(Request, AuthText.InvalidFloor) });
        }

        if (!string.IsNullOrWhiteSpace(floorSlug) && !AccessService.CanAccessFloor(user, floorSlug))
        {
            return FloorForbidden();
        }

        return Ok(await _deviceService.GetAllMeshDevicesAsync(
            floorSlug,
            AccessService.AllowedFloors(user),
            cancellationToken));
    }

    [HttpGet("mesh/by-mesh/{meshId}")]
    public async Task<ActionResult<MeshDeviceResponse>> GetMeshDeviceByMeshId(
        string meshId,
        [FromQuery] string floorSlug,
        CancellationToken cancellationToken)
    {
        var user = await CurrentUserAsync(cancellationToken);
        if (user is null)
        {
            return SessionInvalid();
        }

        if (!FloorSlugs.TryNormalize(floorSlug, out var normalizedFloor))
        {
            return BadRequest(new { message = AuthText.For(Request, AuthText.InvalidFloor) });
        }

        if (!AccessService.CanAccessFloor(user, normalizedFloor))
        {
            return FloorForbidden();
        }

        var meshDevice = await _deviceService.GetMeshDeviceByMeshIdAsync(
            normalizedFloor,
            meshId,
            cancellationToken);
        if (meshDevice is null)
        {
            return NotFound(new { message = AuthText.For(Request, AuthText.MeshDeviceNotFound) });
        }

        return Ok(meshDevice);
    }

    [HttpGet("mesh/{id:guid}")]
    public async Task<ActionResult<MeshDeviceResponse>> GetMeshDevice(Guid id, CancellationToken cancellationToken)
    {
        var user = await CurrentUserAsync(cancellationToken);
        if (user is null)
        {
            return SessionInvalid();
        }

        var meshDevice = await _deviceService.GetMeshDeviceAsync(id, cancellationToken);
        if (meshDevice is null)
        {
            return NotFound(new { message = AuthText.For(Request, AuthText.MeshDeviceNotFound) });
        }

        if (!AccessService.CanAccessFloor(user, meshDevice.FloorSlug))
        {
            return FloorForbidden();
        }

        return Ok(meshDevice);
    }

    [HttpPost("mesh")]
    public async Task<ActionResult<MeshDeviceResponse>> CreateMeshDevice(
        MeshDeviceRequest request,
        CancellationToken cancellationToken)
    {
        var admin = await RequireAdminAsync(cancellationToken);
        if (admin.Result is not null)
        {
            return admin.Result;
        }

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
        var admin = await RequireAdminAsync(cancellationToken);
        if (admin.Result is not null)
        {
            return admin.Result;
        }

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
        var admin = await RequireAdminAsync(cancellationToken);
        if (admin.Result is not null)
        {
            return admin.Result;
        }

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
        var user = await CurrentUserAsync(cancellationToken);
        if (user is null)
        {
            return SessionInvalid();
        }

        if (!await _access.CanControlDeviceAsync(user, id, cancellationToken))
        {
            return FloorForbidden();
        }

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

    private async Task<AppUser?> CurrentUserAsync(CancellationToken cancellationToken)
    {
        var userId = AccessService.UserId(User);
        if (userId is null)
        {
            return null;
        }

        return await _access.GetUserAsync(userId.Value, cancellationToken);
    }

    private async Task<(AppUser? User, ActionResult? Result)> RequireAdminAsync(CancellationToken cancellationToken)
    {
        var user = await CurrentUserAsync(cancellationToken);
        if (user is null)
        {
            return (null, SessionInvalid());
        }

        if (!AccessService.IsAdmin(user))
        {
            return (null, StatusCode(StatusCodes.Status403Forbidden, new
            {
                message = AuthText.For(Request, AuthText.Forbidden),
            }));
        }

        return (user, null);
    }

    private UnauthorizedObjectResult SessionInvalid()
    {
        return Unauthorized(new { message = AuthText.For(Request, AuthText.SessionInvalid) });
    }

    private ObjectResult FloorForbidden()
    {
        return StatusCode(StatusCodes.Status403Forbidden, new
        {
            message = AuthText.For(Request, AuthText.FloorForbidden),
        });
    }

    private ActionResult MapMeshError(string error)
    {
        var message = AuthText.For(Request, error);
        return error switch
        {
            AuthText.DeviceNotFound or AuthText.MeshDeviceNotFound => NotFound(new { message }),
            AuthText.MeshAlreadyAssigned => Conflict(new { message }),
            AuthText.InvalidFloor => BadRequest(new { message }),
            _ => BadRequest(new { message }),
        };
    }
}
