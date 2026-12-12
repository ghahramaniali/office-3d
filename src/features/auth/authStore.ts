"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthUser } from "@/types/auth";

const AUTH_STORAGE_KEY = "github-company-auth";

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  expires: number | null;
  tokenTimestamp: number | null;
  user: AuthUser | null;

  setAuthData: (data: {
    accessToken: string | null;
    refreshToken: string | null;
    expires: number | null;
  }) => void;
  setTokens: (tokens: {
    accessToken?: string | null;
    refreshToken?: string | null;
    expires?: number | null;
    tokenTimestamp?: number | null;
  }) => void;
  setUser: (user: AuthUser | null) => void;
  clearAuth: () => void;

  getAccessToken: () => string | null;
  getRefreshToken: () => string | null;
  isAuthenticated: () => boolean;
  isTokenExpired: () => boolean;
}

const initialAuthState = {
  accessToken: null as string | null,
  refreshToken: null as string | null,
  expires: null as number | null,
  tokenTimestamp: null as number | null,
  user: null as AuthUser | null,
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      ...initialAuthState,

      setAuthData: ({ accessToken, refreshToken, expires }) =>
        set({
          accessToken,
          refreshToken,
          expires: expires != null ? Number(expires) : null,
          tokenTimestamp: Date.now(),
        }),

      setTokens: ({ accessToken, refreshToken, expires, tokenTimestamp }) =>
        set((state) => ({
          accessToken: accessToken ?? state.accessToken,
          refreshToken: refreshToken ?? state.refreshToken,
          expires: expires != null ? Number(expires) : state.expires,
          tokenTimestamp: tokenTimestamp ?? state.tokenTimestamp ?? Date.now(),
        })),

      setUser: (user) => set({ user }),

      clearAuth: () => set({ ...initialAuthState }),

      getAccessToken: () => get().accessToken,

      getRefreshToken: () => get().refreshToken,

      isAuthenticated: () => Boolean(get().accessToken),

      isTokenExpired: () => {
        const { expires, tokenTimestamp, accessToken } = get();
        if (!accessToken || expires == null || tokenTimestamp == null) {
          return true;
        }
        return Date.now() >= Number(tokenTimestamp) + Number(expires) - 300_000;
      },
    }),
    {
      name: AUTH_STORAGE_KEY,
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        expires: state.expires,
        tokenTimestamp: state.tokenTimestamp,
        user: state.user,
      }),
    },
  ),
);
