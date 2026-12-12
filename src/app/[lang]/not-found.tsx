"use client";

import Link from "next/link";
import { useI18n } from "@/i18n/I18nProvider";
import { withLocale } from "@/i18n/paths";

export default function NotFound() {
  const { locale, dictionary } = useI18n();

  return (
    <main
      style={{
        minHeight: "100dvh",
        display: "grid",
        placeItems: "center",
        padding: "2rem",
        textAlign: "center",
      }}
    >
      <div>
        <h1>{dictionary.notFound.title}</h1>
        <p>{dictionary.notFound.body}</p>
        <Link href={withLocale(locale, "/")}>{dictionary.notFound.home}</Link>
      </div>
    </main>
  );
}
