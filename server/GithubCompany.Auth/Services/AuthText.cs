namespace GithubCompany.Auth.Services;

public static class AuthText
{
    public const string EmailRequired = "email_required";
    public const string EmailInvalid = "email_invalid";
    public const string PasswordRequired = "password_required";
    public const string PasswordShort = "password_short";
    public const string RefreshRequired = "refresh_required";
    public const string InvalidCredentials = "invalid_credentials";
    public const string SessionExpired = "session_expired";
    public const string SessionInvalid = "session_invalid";
    public const string UserNotFound = "user_not_found";
    public const string InvalidRequest = "invalid_request";
    public const string ServerError = "server_error";

    private static readonly Dictionary<string, string> English = new()
    {
        [EmailRequired] = "Email is required",
        [EmailInvalid] = "Enter a valid email address",
        [PasswordRequired] = "Password is required",
        [PasswordShort] = "Password must be at least 6 characters",
        [RefreshRequired] = "A refresh token is required",
        [InvalidCredentials] = "The email or password is incorrect",
        [SessionExpired] = "Your session has expired. Sign in again.",
        [SessionInvalid] = "The session is not valid.",
        [UserNotFound] = "User was not found.",
        [InvalidRequest] = "The request is not valid",
        [ServerError] = "Internal server error",
    };

    private static readonly Dictionary<string, string> Persian = new()
    {
        [EmailRequired] = "ایمیل الزامی است",
        [EmailInvalid] = "فرمت ایمیل صحیح نیست",
        [PasswordRequired] = "رمز عبور الزامی است",
        [PasswordShort] = "رمز عبور باید حداقل ۶ کاراکتر باشد",
        [RefreshRequired] = "توکن تمدید الزامی است",
        [InvalidCredentials] = "ایمیل یا رمز عبور اشتباه است",
        [SessionExpired] = "نشست منقضی شده است. دوباره وارد شوید.",
        [SessionInvalid] = "نشست معتبر نیست.",
        [UserNotFound] = "کاربر یافت نشد.",
        [InvalidRequest] = "درخواست نامعتبر است",
        [ServerError] = "خطای داخلی سرور",
    };

    public static bool IsKey(string value) => English.ContainsKey(value);

    public static string For(HttpRequest request, string key)
    {
        var header = request.Headers.AcceptLanguage.ToString();
        var english = header.StartsWith("en", StringComparison.OrdinalIgnoreCase);
        var table = english ? English : Persian;
        return table.TryGetValue(key, out var text) ? text : key;
    }
}
