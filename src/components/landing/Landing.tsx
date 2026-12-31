"use client";

import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { LocaleSwitch } from "@/components/i18n/LocaleSwitch";
import { formatMessage } from "@/i18n/format";
import { useI18n } from "@/i18n/I18nProvider";
import { withLocale } from "@/i18n/paths";
import styles from "./Landing.module.css";

const FEATURE_ICONS = [
  <svg key="view" width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path
      d="M12 2L20 7V17L12 22L4 17V7L12 2Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>,
  <svg key="secure" width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path
      d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9 12l2 2 4-4"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>,
  <svg key="guide" width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path
      d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>,
];

export function Landing() {
  const { locale, dictionary } = useI18n();
  const copy = dictionary.landing;
  const name = dictionary.company.name;
  const titleAfter = formatMessage(copy.titleAfter, { name });

  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <div className={styles.bar}>
          <Link href={withLocale(locale, "/")} className={styles.brand}>
            <span className={styles.logoBox} aria-hidden="true">
              <Logo />
            </span>
            <span>{name}</span>
          </Link>
          <LocaleSwitch tone="header" />
        </div>
      </header>

      <main className={styles.main}>
        <section className={styles.hero}>
          <div className={styles.copy}>
            <h1 className={styles.title}>
              {copy.titleBefore && <>{copy.titleBefore} </>}
              <span className={styles.titleAccent}>{copy.titleAccent}</span>
              {titleAfter && <> {titleAfter}</>}
            </h1>
            <p className={styles.lead}>{copy.lead}</p>
            <Link href={withLocale(locale, "/login")} className={styles.loginButton}>
              <span>{copy.login}</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M15 18L9 12L15 6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          </div>

          <div className={styles.visual}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/design/office-exterior.png" alt={copy.heroAlt} />
            <div className={`${styles.marker} ${styles.markerTop}`}>
              <span className={`${styles.dot} ${styles.dotTeal}`} />
              <strong>{copy.floors[1]}</strong>
              <span>{copy.floorFirstHint}</span>
            </div>
            <div className={`${styles.marker} ${styles.markerBottom}`}>
              <span className={`${styles.dot} ${styles.dotGreen}`} />
              <strong>{copy.floors[0]}</strong>
              <span>{copy.floorGroundHint}</span>
            </div>
          </div>
        </section>

        <section className={styles.features} aria-label={copy.featuresLabel}>
          {copy.features.map((feature, index) => (
            <article key={feature.title} className={styles.feature}>
              <div className={styles.featureHead}>
                <span
                  className={`${styles.featureIcon} ${
                    index === 1 ? styles.featureIconTeal : ""
                  }`}
                >
                  {FEATURE_ICONS[index]}
                </span>
                <h2>{feature.title}</h2>
              </div>
              <p>{feature.description}</p>
            </article>
          ))}
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <p>{formatMessage(dictionary.common.copyright, { name })}</p>
          <span dir="ltr">{dictionary.common.footerLatin}</span>
        </div>
      </footer>
    </div>
  );
}
