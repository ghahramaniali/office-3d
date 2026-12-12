"use client";

import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { LocaleSwitch } from "@/components/i18n/LocaleSwitch";
import { formatMessage } from "@/i18n/format";
import { useI18n } from "@/i18n/I18nProvider";
import { withLocale } from "@/i18n/paths";
import styles from "./Landing.module.css";

const FEATURE_ICONS = [
  <svg key="view" width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path
      d="M12 2L20 7V17L12 22L4 17V7L12 2Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>,
  <svg key="secure" width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path
      d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>,
  <svg key="guide" width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path
      d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2v10z"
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
      <span className={styles.grain} aria-hidden="true" />
      <span className={styles.particles} aria-hidden="true">
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i} className={styles.particle} />
        ))}
      </span>

      <header className={styles.topbar}>
        <div className={styles.brand}>
          <span className={styles.logoBox} aria-hidden="true">
            <Logo />
          </span>
          <span>{name}</span>
        </div>
        <LocaleSwitch />
      </header>

      <main className={styles.hero}>
        <div className={styles.copy}>
          <h1 className={styles.title}>
            {copy.titleBefore && <>{copy.titleBefore} </>}
            <span className={styles.titleAccent}>{copy.titleAccent}</span>
            {titleAfter && <> {titleAfter}</>}
          </h1>

          <p className={styles.lead}>{copy.lead}</p>

          <div className={styles.actions}>
            <Link href={withLocale(locale, "/login")} className={styles.loginButton}>
              <span>{copy.login}</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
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
        </div>

        <div className={styles.visual} aria-hidden="true">
          <span className={styles.orbit} />
          <span className={styles.visualGlow} />
          <div className={styles.tower}>
            <div className={styles.floors}>
              {copy.floors.map((floor) => (
                <div key={floor} className={styles.floor}>
                  <span className={styles.floorIcon}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <span className={styles.floorName}>{floor}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <section className={styles.featuresWrap} aria-label={copy.featuresLabel}>
        <div className={styles.features}>
          {copy.features.map((feature, index) => (
            <article key={feature.title} className={styles.feature}>
              <div className={styles.featureHead}>
                <span className={styles.featureIcon}>{FEATURE_ICONS[index]}</span>
                <h3>{feature.title}</h3>
              </div>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className={styles.footer}>
        {formatMessage(dictionary.common.copyright, { name })}
      </footer>
    </div>
  );
}
