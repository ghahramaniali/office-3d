"use client";

import Link from "next/link";
import { useI18n } from "@/i18n/I18nProvider";
import { withLocale } from "@/i18n/paths";
import styles from "./not-found.module.css";

export default function NotFound() {
  const { locale, dictionary } = useI18n();

  return (
    <main className={styles.page}>
      <div className={styles.badge}>{dictionary.notFound.code}</div>
      <div className={styles.copy}>
        <h1>{dictionary.notFound.title}</h1>
        <p>{dictionary.notFound.body}</p>
      </div>
      <Link href={withLocale(locale, "/")} className={styles.home}>
        {dictionary.notFound.home}
      </Link>
    </main>
  );
}
