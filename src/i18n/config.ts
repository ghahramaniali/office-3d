export const locales = ["fa", "en"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "fa";

export const LOCALE_COOKIE = "github-company-locale";

export function isLocale(value: string | undefined | null): value is Locale {
  return value === "fa" || value === "en";
}

export function localeDirection(locale: Locale): "rtl" | "ltr" {
  return locale === "fa" ? "rtl" : "ltr";
}

export function localeFromAcceptLanguage(header: string | null): Locale {
  if (!header) return defaultLocale;

  const tags = header
    .split(",")
    .map((part) => part.split(";")[0]?.trim().toLowerCase())
    .filter((tag): tag is string => Boolean(tag));

  for (const tag of tags) {
    if (tag.startsWith("en")) return "en";
    if (tag.startsWith("fa")) return "fa";
  }

  return defaultLocale;
}
