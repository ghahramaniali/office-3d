"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { AppInitialDataType, AppStoreType } from "./appType";

const initialState: AppInitialDataType = {
  sidebarDesktopMode: "closed",
};

export const useAppStore = create<AppStoreType>()(
  persist(
    (set) => ({
      ...initialState,
      setSidebarDesktopMode: (sidebarDesktopMode) => set({ sidebarDesktopMode }),
      reset: () => set(initialState),
    }),
    {
      name: "app-store",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
