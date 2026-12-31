"use client";

import { useSyncExternalStore } from "react";
import { useAuthStore } from "@/store/auth";

export function useAuthHydration() {
  return useSyncExternalStore(
    (onStoreChange) => useAuthStore.persist.onFinishHydration(onStoreChange),
    () => useAuthStore.persist.hasHydrated(),
    () => false,
  );
}
