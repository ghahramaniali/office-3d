import { isLocale, type Locale } from "@/i18n/config";

export function stripLocale(pathname: string): string {
  const [, maybeLocale, ...rest] = pathname.split("/");
  if (!isLocale(maybeLocale)) return pathname || "/";
  const tail = rest.filter(Boolean).join("/");
  return tail ? `/${tail}` : "/";
}

export function withLocale(locale: Locale, path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (normalized === "/") return `/${locale}`;
  return `/${locale}${normalized}`;
}
