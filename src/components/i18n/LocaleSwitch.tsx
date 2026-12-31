"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOCALE_COOKIE, locales, type Locale } from "@/i18n/config";
import { useI18n } from "@/i18n/I18nProvider";
import { stripLocale, withLocale } from "@/i18n/paths";
import styles from "./LocaleSwitch.module.css";

function rememberLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
}

export function LocaleSwitch({
  tone = "light",
}: {
  tone?: "light" | "dark" | "header" | "plain";
}) {
  const pathname = usePathname();
  const { locale, dictionary } = useI18n();
  const rest = stripLocale(pathname);

  return (
    <nav
      className={`${styles.switch} ${styles[tone]}`}
      aria-label={dictionary.locale.label}
    >
      {locales.map((item) => {
        const active = item === locale;
        return (
          <Link
            key={item}
            href={withLocale(item, rest)}
            hrefLang={item}
            lang={item}
            aria-current={active ? "true" : undefined}
            className={`${styles.option} ${active ? styles.active : ""}`}
            onClick={() => rememberLocale(item)}
          >
            {dictionary.locale[item]}
          </Link>
        );
      })}
    </nav>
  );
}
