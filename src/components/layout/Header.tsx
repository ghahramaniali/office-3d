"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { LocaleSwitch } from "@/components/i18n/LocaleSwitch";
import { useI18n } from "@/i18n/I18nProvider";
import { stripLocale, withLocale } from "@/i18n/paths";
import { FLOORS } from "@/features/floors/floors";
import { localizeFloor } from "@/features/floors/localize";
import { useGetCurrentUser, useLogout, useAuthStore } from "@/hooks/useAuth";
import { useAppStore } from "@/store/app";
import styles from "./Header.module.css";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const token = useAuthStore((state) => state.token);
  const sidebarDesktopMode = useAppStore((state) => state.sidebarDesktopMode);
  const setSidebarDesktopMode = useAppStore((state) => state.setSidebarDesktopMode);
  const currentUser = useGetCurrentUser(Boolean(token));
  const logout = useLogout();
  const { locale, dictionary } = useI18n();
  const path = stripLocale(pathname);
  const user = currentUser.data;
  const isSidebarOpen = sidebarDesktopMode === "open";

  const isHome = path === "/home";
  const isLogin = path === "/login";

  const handleLogout = async () => {
    await logout.mutateAsync({});
    router.replace(withLocale(locale, "/"));
  };

  const handleFloorNavigation = (floorPath: string) => {
    setSidebarDesktopMode("closed");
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
              onClick={() => setSidebarDesktopMode("open")}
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
        </div>
      </header>

      {isSidebarOpen && (
        <>
          <div
            className={styles.overlay}
            onClick={() => setSidebarDesktopMode("closed")}
          />
          <aside className={styles.sidebar}>
            <div className={styles.sidebarHeader}>
              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setSidebarDesktopMode("closed")}
                aria-label={dictionary.common.close}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M18 6L6 18M6 6L18 18"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <span className={styles.sidebarTitle}>{dictionary.header.sidebarTitle}</span>
            </div>

            <nav className={styles.sidebarNav}>
              <div className={styles.navSection}>
                <span className={styles.navSectionTitle}>{dictionary.header.floors}</span>
                {FLOORS.map((floor) => (
                  <button
                    key={floor.slug}
                    type="button"
                    className={styles.floorItem}
                    onClick={() => handleFloorNavigation(floor.path)}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      className={styles.floorIcon}
                    >
                      <path
                        d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>{localizeFloor(floor, dictionary).title}</span>
                  </button>
                ))}
              </div>
            </nav>

            <div className={styles.sidebarFooter}>
              <div className={styles.actionSection}>
                <Link
                  href={withLocale(locale, "/home")}
                  className={styles.actionItem}
                  onClick={() => setSidebarDesktopMode("closed")}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>{dictionary.common.home}</span>
                </Link>
                <div className={styles.localeWrapper}>
                  <LocaleSwitch tone="dark" />
                </div>
                {user && (
                  <button
                    type="button"
                    className={styles.actionItem}
                    onClick={handleLogout}
                    title={user.email?.toString() ?? dictionary.header.logout}
                    aria-label={dictionary.header.logout}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    </svg>
                    <span>{dictionary.header.logout}</span>
                  </button>
                )}
              </div>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
