"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { LocaleSwitch } from "@/components/i18n/LocaleSwitch";
import { useI18n } from "@/i18n/I18nProvider";
import { stripLocale, withLocale } from "@/i18n/paths";
import { FLOORS } from "@/features/floors/floors";
import { localizeFloor } from "@/features/floors/localize";
import { useAuth } from "@/features/auth/AuthProvider";
import styles from "./Header.module.css";

export function Header() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { locale, dictionary } = useI18n();
  const path = stripLocale(pathname);

  const isHome = path === "/home";
  const isLogin = path === "/login";

  const handleLogout = async () => {
    await logout();
    router.replace(withLocale(locale, "/"));
  };

  const handleFloorNavigation = (floorPath: string) => {
    setIsSidebarOpen(false);
    router.push(withLocale(locale, floorPath));
  };

  if (isLogin) return null;

  return (
    <>
      <header className={styles.header}>
        <div className={styles.container}>
          <div className={styles.start}>
            <button
              type="button"
              className={styles.menuButton}
              onClick={() => setIsSidebarOpen(true)}
              aria-label={dictionary.header.menu}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M3 12H21M3 6H21M3 18H21"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            {!isHome && (
              <button
                type="button"
                className={styles.ghostButton}
                onClick={() => router.push(withLocale(locale, "/home"))}
                aria-label={dictionary.header.backHome}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M15 18L9 12L15 6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className={styles.label}>{dictionary.common.back}</span>
              </button>
            )}
          </div>

          <div className={styles.brand}>
            <span className={styles.logoTile} aria-hidden="true">
              <Logo />
            </span>
            <h1 className={styles.title}>{dictionary.company.name}</h1>
          </div>

          <div className={styles.actions}>
            <LocaleSwitch tone="dark" />
            {user && (
              <button
                type="button"
                className={styles.logoutButton}
                onClick={handleLogout}
                title={user.email?.toString() ?? dictionary.header.logout}
                aria-label={dictionary.header.logout}
              >
                <span className={styles.label}>{dictionary.header.logout}</span>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  className={styles.logoutIcon}
                >
                  <path
                    d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            )}
          </div>
        </div>
      </header>

      {isSidebarOpen && (
        <>
          <div
            className={styles.overlay}
            onClick={() => setIsSidebarOpen(false)}
          />
          <aside className={styles.sidebar}>
            <button
              type="button"
              className={styles.closeButton}
              onClick={() => setIsSidebarOpen(false)}
              aria-label={dictionary.common.close}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path
                  d="M18 6L6 18M6 6L18 18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <h2 className={styles.sidebarTitle}>{dictionary.header.sidebarTitle}</h2>

            <nav className={styles.sidebarNav}>
              {FLOORS.map((floor) => (
                <button
                  key={floor.slug}
                  type="button"
                  className={styles.floorItem}
                  onClick={() => handleFloorNavigation(floor.path)}
                >
                  <span>{localizeFloor(floor, dictionary).title}</span>
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    className={styles.chevron}
                  >
                    <path
                      d="M9 18L15 12L9 6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              ))}
            </nav>

            <Link
              href={withLocale(locale, "/home")}
              className={styles.sidebarFooter}
              onClick={() => setIsSidebarOpen(false)}
            >
              {dictionary.common.home}
            </Link>
          </aside>
        </>
      )}
    </>
  );
}
