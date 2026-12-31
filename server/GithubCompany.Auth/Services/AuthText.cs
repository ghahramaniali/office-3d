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
    public const string DeviceNotFound = "device_not_found";
    public const string MeshDeviceNotFound = "mesh_device_not_found";
    public const string MeshAlreadyAssigned = "mesh_already_assigned";
    public const string DeviceAlreadyAssigned = "device_already_assigned";
    public const string InvalidDeviceState = "invalid_device_state";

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
        [DeviceNotFound] = "Device was not found.",
        [MeshDeviceNotFound] = "Mesh assignment was not found.",
        [MeshAlreadyAssigned] = "This mesh is already assigned to a device.",
        [DeviceAlreadyAssigned] = "This device is already assigned to another mesh.",
        [InvalidDeviceState] = "The device state is not valid.",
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
        [DeviceNotFound] = "دستگاه یافت نشد.",
        [MeshDeviceNotFound] = "اتصال مش یافت نشد.",
        [MeshAlreadyAssigned] = "این مش قبلاً به یک دستگاه وصل شده است.",
        [DeviceAlreadyAssigned] = "این دستگاه قبلاً به مش دیگری وصل شده است.",
        [InvalidDeviceState] = "وضعیت دستگاه معتبر نیست.",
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
