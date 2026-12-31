using GithubCompany.Auth.Contracts;
using GithubCompany.Auth.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GithubCompany.Auth.Controllers;

[ApiController]
[Authorize(Roles = UserRoles.Admin)]
[Route("api/users")]
public sealed class UsersController : ControllerBase
{
    private readonly UserService _users;
    private readonly AccessService _access;

    public UsersController(UserService users, AccessService access)
    {
        _users = users;
        _access = access;
    }

    [HttpGet]
    public async Task<ActionResult<List<UserResponse>>> List(CancellationToken cancellationToken)
    {
        var current = await CurrentAdminAsync(cancellationToken);
        if (current is null)
        {
            return ForbidAdmin();
        }

        return Ok(await _users.ListAsync(cancellationToken));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<UserResponse>> Get(Guid id, CancellationToken cancellationToken)
    {
        var current = await CurrentAdminAsync(cancellationToken);
        if (current is null)
        {
            return ForbidAdmin();
        }

        var user = await _users.GetAsync(id, cancellationToken);
        if (user is null)
        {
            return NotFound(new { message = AuthText.For(Request, AuthText.UserNotFound) });
        }

        return Ok(user);
    }

    [HttpPost]
    public async Task<ActionResult<UserResponse>> Create(
        CreateUserRequest request,
        CancellationToken cancellationToken)
    {
        var current = await CurrentAdminAsync(cancellationToken);
        if (current is null)
        {
            return ForbidAdmin();
        }

        var (user, error) = await _users.CreateAsync(request, cancellationToken);
        if (error is not null)
        {
            return MapError(error);
        }

        return CreatedAtAction(nameof(Get), new { id = user!.Id }, user);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<UserResponse>> Update(
        Guid id,
        UpdateUserRequest request,
        CancellationToken cancellationToken)
    {
        var current = await CurrentAdminAsync(cancellationToken);
        if (current is null)
        {
            return ForbidAdmin();
        }

        var (user, error) = await _users.UpdateAsync(id, request, cancellationToken);
        if (error is not null)
        {
            return MapError(error);
        }

        return Ok(user);
    }

    private async Task<Data.Entities.AppUser?> CurrentAdminAsync(CancellationToken cancellationToken)
    {
        var userId = AccessService.UserId(User);
        if (userId is null)
        {
            return null;
        }

        var user = await _access.GetUserAsync(userId.Value, cancellationToken);
        return user is not null && AccessService.IsAdmin(user) ? user : null;
    }

    private ActionResult ForbidAdmin()
    {
        return StatusCode(StatusCodes.Status403Forbidden, new
        {
            message = AuthText.For(Request, AuthText.Forbidden),
        });
    }

    private ActionResult MapError(string error)
    {
        var message = AuthText.For(Request, error);
        return error switch
        {
            AuthText.UserNotFound => NotFound(new { message }),
            AuthText.EmailTaken => Conflict(new { message }),
            AuthText.MainAdminLocked => Conflict(new { message }),
            _ => BadRequest(new { message }),
        };
    }
}
