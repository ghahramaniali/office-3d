"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/AuthProvider";
import { Spinner } from "@/components/ui/spinner";
import { useI18n } from "@/i18n/I18nProvider";
import { withLocale } from "@/i18n/paths";

/**
 * Client side route guard. Replaces `ProtectedRoute` from react-router:
 * renders a spinner while the auth store rehydrates, then redirects to
 * `/login` when there is no session, keeping the attempted URL in mind.
 */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { locale, dictionary } = useI18n();

  useEffect(() => {
    if (loading || user) return;
    router.replace(withLocale(locale, "/login"));
  }, [loading, user, router, locale]);

  if (loading) {
    return <Spinner label={dictionary.common.loading} />;
  }

  if (!user) {
    return null;
  }

  return <>{children}</>;
}
