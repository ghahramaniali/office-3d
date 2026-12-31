using System.ComponentModel.DataAnnotations;
using GithubCompany.Auth.Services;

namespace GithubCompany.Auth.Contracts;

public sealed class LoginRequest
{
    [Required(ErrorMessage = AuthText.EmailRequired)]
    [EmailAddress(ErrorMessage = AuthText.EmailInvalid)]
    public string Email { get; set; } = "";

    [Required(ErrorMessage = AuthText.PasswordRequired)]
    [MinLength(6, ErrorMessage = AuthText.PasswordShort)]
    public string Password { get; set; } = "";
}

public sealed class RefreshRequest
{
    [Required(ErrorMessage = AuthText.RefreshRequired)]
    public string RefreshToken { get; set; } = "";
}

public sealed class LogoutRequest
{
    public string? RefreshToken { get; set; }
}

public sealed record UserResponse(
    Guid Id,
    string Email,
    string Name,
    string FirstName,
    string LastName,
    string Role,
    bool IsMainAdmin,
    IReadOnlyList<string> FloorSlugs);

public sealed record AuthResponse(
    string AccessToken,
    string RefreshToken,
    int ExpiresIn,
    UserResponse User);
