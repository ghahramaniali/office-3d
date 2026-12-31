"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/ui/spinner";
import { canAccessFloor } from "@/features/users/access";
import { useGetCurrentUser, useAuthStore } from "@/hooks/useAuth";
import { useI18n } from "@/i18n/I18nProvider";
import { withLocale } from "@/i18n/paths";

export function RequireFloorAccess({
  floorSlug,
  children,
}: {
  floorSlug: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const token = useAuthStore((state) => state.token);
  const currentUser = useGetCurrentUser(Boolean(token));
  const { locale, dictionary } = useI18n();
  const allowed = canAccessFloor(currentUser.data, floorSlug);

  useEffect(() => {
    if (!currentUser.data || allowed) return;
    router.replace(withLocale(locale, "/home"));
  }, [allowed, currentUser.data, locale, router]);

  if (currentUser.isLoading || !currentUser.data) {
    return <Spinner label={dictionary.common.loading} />;
  }

  if (!allowed) {
    return null;
  }

  return <>{children}</>;
}
