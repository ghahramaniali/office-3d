# شرکت گیتهاب

نمای سه‌بعدی دفتر **شرکت گیتهاب** با Next.js و TypeScript: لندینگ، ورود کارکنان، استک دو طبقه و ویوور هر طبقه.

احراز هویت یک API جدا با ASP.NET Core است و در `server/GithubCompany.Auth` قرار دارد. فرانت توکن را در `localStorage` با کلید `github-company-auth` نگه می‌دارد.

## اجرا

دو فرآیند لازم است.

احراز هویت، روی [http://localhost:5080](http://localhost:5080):

```bash
dotnet run --project server/GithubCompany.Auth/GithubCompany.Auth.csproj --launch-profile http
```

فرانت، روی [http://localhost:5000](http://localhost:5000):

```bash
npm install
npm run dev
```

`.env.local` را از `.env.example` بسازید:

```
NEXT_PUBLIC_AUTH_API_URL=http://localhost:5080
```

## حساب‌های نمونه

فقط در محیط Development ساخته می‌شوند:

| ایمیل | رمز |
|---|---|
| `admin@githubco.local` | `Github@1404` |
| `staff@githubco.local` | `Staff@1404` |

## مسیرهای فرانت

| مسیر | صفحه | نیاز به ورود |
|---|---|---|
| `/` | هدایت به زبان مرورگر یا کوکی، پیش‌فرض فارسی | خیر |
| `/fa` و `/en` | لندینگ | خیر |
| `/fa/login` و `/en/login` | فرم ورود | خیر |
| `/fa/home` و `/en/home` | استک دو طبقه دفتر | بله |
| `/fa/floors/floor1` و `/en/floors/floor1` | همکف | بله |
| `/fa/floors/floor2` و `/en/floors/floor2` | طبقه اول | بله |

زبان رابط از مسیر می‌آید. سوئیچر زبان همان صفحه را در زبان دیگر باز می‌کند و انتخاب را در کوکی `github-company-locale` نگه می‌دارد. درخواست‌های ورود هدر `Accept-Language` را می‌فرستند تا پیام‌های API هم فارسی یا انگلیسی باشند.

مدل‌ها: `public/models/office1.glb` و `public/models/office2.glb`. پیش‌نمایش طبقات: `public/images/building/1.png` و `2.png`.

## API احراز هویت

| روش | مسیر | توضیح |
|---|---|---|
| `GET` | `/api/health` | سلامت سرویس |
| `POST` | `/api/auth/login` | ورود با ایمیل و رمز؛ برمی‌گرداند access token، refresh token و کاربر |
| `POST` | `/api/auth/refresh` | چرخش refresh token |
| `GET` | `/api/auth/me` | پروفایل کاربر جاری |
| `POST` | `/api/auth/logout` | باطل کردن refresh token |

رمزها با PBKDF2 ذخیره می‌شوند. Access token یک JWT سی‌دقیقه‌ای است و refresh token هفت روز در SQLite (`auth.db`) می‌ماند. استفاده دوباره از refresh token باطل‌شده، نشست‌های فعال همان کاربر را می‌بندد.

کلید امضای JWT در Development داخل `appsettings.Development.json` است. برای هر محیط دیگر `Jwt:Key` را با یک مقدار حداقل ۳۲ بایتی عوض کنید و `Seed:Enabled` را خاموش بگذارید.
