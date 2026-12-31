"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { LocaleSwitch } from "@/components/i18n/LocaleSwitch";
import { ModeToggle } from "@/components/viewer/ModeToggle";
import { useViewerMode } from "@/components/viewer/ViewerModeContext";
import { useI18n } from "@/i18n/I18nProvider";
import { stripLocale, withLocale } from "@/i18n/paths";
import { localizeFloor } from "@/features/floors/localize";
import { allowedFloors, displayName, isAdmin } from "@/features/users/access";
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
  const floors = allowedFloors(user);
  const admin = isAdmin(user);
  const isSidebarOpen = sidebarDesktopMode === "open";
  const viewerMode = useViewerMode();

  const isHome = path === "/home";
  const isLogin = path === "/login";
  const isFloor = path.startsWith("/floors/");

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
              className={styles.iconButton}
              onClick={() => setSidebarDesktopMode("open")}
              aria-label={dictionary.header.menu}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path
                  d="M3 12H21M3 6H21M3 18H21"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>

            {!isHome && (
              <button
                type="button"
                className={`${styles.iconButton} ${styles.backButton}`}
                onClick={() => router.push(withLocale(locale, "/home"))}
                aria-label={dictionary.header.backHome}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M15 18L9 12L15 6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            )}

            <Link href={withLocale(locale, "/home")} className={styles.brand}>
              <span className={styles.logoTile} aria-hidden="true">
                <Logo />
              </span>
              <span className={styles.title}>{dictionary.company.name}</span>
            </Link>
          </div>

          <div className={styles.end}>
            {isFloor && admin && viewerMode && (
              <ModeToggle
                mode={viewerMode.mode}
                onModeChange={viewerMode.setMode}
              />
            )}
            {user && (
              <span className={styles.userChip}>{displayName(user)}</span>
            )}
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
              <span className={styles.sidebarTitle}>{dictionary.header.sidebarTitle}</span>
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
                  />
                </svg>
              </button>
            </div>

            <nav className={styles.sidebarNav}>
              <div className={styles.navSection}>
                <span className={styles.navSectionTitle}>{dictionary.header.floors}</span>
                {floors.map((floor) => (
                  <button
                    key={floor.slug}
                    type="button"
                    className={styles.floorItem}
                    onClick={() => handleFloorNavigation(floor.path)}
                  >
                    <span>{localizeFloor(floor, dictionary).title}</span>
                  </button>
                ))}
              </div>

              <div className={styles.actionSection}>
                {admin && (
                  <Link
                    href={withLocale(locale, "/users")}
                    className={styles.actionItem}
                    onClick={() => setSidebarDesktopMode("closed")}
                  >
                    {dictionary.header.users}
                  </Link>
                )}
                <Link
                  href={withLocale(locale, "/home")}
                  className={styles.actionItem}
                  onClick={() => setSidebarDesktopMode("closed")}
                >
                  {dictionary.common.home}
                </Link>
                <div className={styles.localeRow}>
                  <span>{dictionary.locale.label}</span>
                  <LocaleSwitch tone="dark" />
                </div>
                {user && (
                  <button
                    type="button"
                    className={`${styles.actionItem} ${styles.logout}`}
                    onClick={handleLogout}
                  >
                    {dictionary.header.logout}
                  </button>
                )}
              </div>
            </nav>

            {user && (
              <div className={styles.sidebarFooter}>
                <span dir="ltr">{user.email}</span>
              </div>
            )}
          </aside>
        </>
      )}
    </>
  );
}
