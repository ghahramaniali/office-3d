"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { AuthInitialDataType, AuthStoreType, LoginPayload } from "./authType";

const AUTH_CHANNEL = "auth";

const initialState: AuthInitialDataType = {
  token: null,
  refreshToken: null,
  expiresIn: null,
  tokenTimestamp: null,
  role: null,
};

function applyLogin(payload: LoginPayload): AuthInitialDataType {
  return {
    token: payload.token,
    refreshToken: payload.refreshToken,
    expiresIn: payload.expiresIn,
    tokenTimestamp: Date.now(),
    role: payload.role ?? null,
  };
}

function broadcastLogin(payload: LoginPayload) {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") {
    return;
  }

  const channel = new BroadcastChannel(AUTH_CHANNEL);
  channel.postMessage({ type: "login", payload });
  channel.close();
}

export const useAuthStore = create<AuthStoreType>()(
  persist(
    (set, get) => ({
      ...initialState,

      setLogin: (payload) => {
        set(applyLogin(payload));
        broadcastLogin(payload);
      },

      setLoginForSync: (payload) => {
        set(applyLogin(payload));
      },

      setRole: (role) => set({ role }),

      removeLogin: () => set({ ...initialState }),

      reset: () => set({ ...initialState }),

      isTokenExpired: () => {
        const { token, expiresIn, tokenTimestamp } = get();
        if (!token || expiresIn == null || tokenTimestamp == null) {
          return true;
        }
        return Date.now() >= tokenTimestamp + expiresIn * 1000 - 300_000;
      },
    }),
    {
      name: "auth-store",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

if (typeof window !== "undefined" && typeof BroadcastChannel !== "undefined") {
  const channel = new BroadcastChannel(AUTH_CHANNEL);
  channel.onmessage = (event: MessageEvent<{ type?: string; payload?: LoginPayload }>) => {
    if (event.data?.type === "login" && event.data.payload) {
      useAuthStore.getState().setLoginForSync(event.data.payload);
    }
    if (event.data?.type === "logout") {
      useAuthStore.getState().reset();
    }
  };
}
