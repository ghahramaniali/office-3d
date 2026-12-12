using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using GithubCompany.Auth.Contracts;
using GithubCompany.Auth.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GithubCompany.Auth.Controllers;

[ApiController]
[Route("api/auth")]
public sealed class AuthController : ControllerBase
{
    private readonly AuthService _auth;

    public AuthController(AuthService auth)
    {
        _auth = auth;
    }

    [AllowAnonymous]
    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login(
        LoginRequest request,
        CancellationToken cancellationToken)
    {
        var session = await _auth.LoginAsync(request.Email, request.Password, cancellationToken);
        if (session is null)
        {
            return Unauthorized(new { message = AuthText.For(Request, AuthText.InvalidCredentials) });
        }

        return Ok(session);
    }

    [AllowAnonymous]
    [HttpPost("refresh")]
    public async Task<ActionResult<AuthResponse>> Refresh(
        RefreshRequest request,
        CancellationToken cancellationToken)
    {
        var session = await _auth.RefreshAsync(request.RefreshToken, cancellationToken);
        if (session is null)
        {
            return Unauthorized(new { message = AuthText.For(Request, AuthText.SessionExpired) });
        }

        return Ok(session);
    }

    [Authorize]
    [HttpPost("logout")]
    public async Task<IActionResult> Logout(
        LogoutRequest request,
        CancellationToken cancellationToken)
    {
        var userId = CurrentUserId();
        if (userId is null)
        {
            return Unauthorized(new { message = AuthText.For(Request, AuthText.SessionInvalid) });
        }

        await _auth.LogoutAsync(userId.Value, request.RefreshToken, cancellationToken);
        return NoContent();
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<UserResponse>> Me(CancellationToken cancellationToken)
    {
        var userId = CurrentUserId();
        if (userId is null)
        {
            return Unauthorized(new { message = AuthText.For(Request, AuthText.SessionInvalid) });
        }

        var user = await _auth.GetUserAsync(userId.Value, cancellationToken);
        if (user is null)
        {
            return Unauthorized(new { message = AuthText.For(Request, AuthText.UserNotFound) });
        }

        return Ok(user);
    }

    private Guid? CurrentUserId()
    {
        var subject = User.FindFirstValue(JwtRegisteredClaimNames.Sub);
        return Guid.TryParse(subject, out var userId) ? userId : null;
    }
}
