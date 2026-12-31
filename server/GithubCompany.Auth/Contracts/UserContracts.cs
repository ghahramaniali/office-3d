using System.ComponentModel.DataAnnotations;
using GithubCompany.Auth.Services;

namespace GithubCompany.Auth.Contracts;

public sealed class CreateUserRequest
{
    [Required(ErrorMessage = AuthText.NameRequired)]
    [StringLength(100)]
    public string Name { get; set; } = "";

    [Required(ErrorMessage = AuthText.EmailRequired)]
    [EmailAddress(ErrorMessage = AuthText.EmailInvalid)]
    public string Email { get; set; } = "";

    [Required(ErrorMessage = AuthText.PasswordRequired)]
    [MinLength(6, ErrorMessage = AuthText.PasswordShort)]
    public string Password { get; set; } = "";

    [Required(ErrorMessage = AuthText.RoleRequired)]
    public string Role { get; set; } = "";

    public List<string> FloorSlugs { get; set; } = [];
}

public sealed class UpdateUserRequest
{
    [Required(ErrorMessage = AuthText.NameRequired)]
    [StringLength(100)]
    public string Name { get; set; } = "";

    [Required(ErrorMessage = AuthText.EmailRequired)]
    [EmailAddress(ErrorMessage = AuthText.EmailInvalid)]
    public string Email { get; set; } = "";

    public string? Password { get; set; }

    [Required(ErrorMessage = AuthText.RoleRequired)]
    public string Role { get; set; } = "";

    public List<string> FloorSlugs { get; set; } = [];
}
