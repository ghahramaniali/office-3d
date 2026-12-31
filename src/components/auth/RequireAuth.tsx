"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/ui/spinner";
import { useAuthHydration } from "@/hooks/useAuthHydration";
import { useGetCurrentUser, useAuthStore } from "@/hooks/useAuth";
import { useI18n } from "@/i18n/I18nProvider";
import { withLocale } from "@/i18n/paths";

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const hydrated = useAuthHydration();
  const token = useAuthStore((state) => state.token);
  const { locale, dictionary } = useI18n();
  const currentUser = useGetCurrentUser(hydrated && Boolean(token));

  useEffect(() => {
    if (!hydrated || token) return;
    router.replace(withLocale(locale, "/login"));
  }, [hydrated, token, router, locale]);

  if (!hydrated || (token && currentUser.isLoading)) {
    return <Spinner label={dictionary.common.loading} />;
  }

  if (!token) {
    return null;
  }

  return <>{children}</>;
}
