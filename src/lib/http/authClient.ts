import axios from "axios";
import type { InternalAxiosRequestConfig } from "axios";
import { useAuthStore } from "@/features/auth/authStore";
import type { AuthSession } from "@/types/auth";

declare module "axios" {
  export interface AxiosRequestConfig {
    skipAuth?: boolean;
  }
}

export const AUTH_API_URL =
  process.env.NEXT_PUBLIC_AUTH_API_URL || "http://localhost:5080";

function currentAcceptLanguage() {
  if (typeof document !== "undefined" && document.documentElement.lang === "en") {
    return "en";
  }
  return "fa";
}

function jsonHeaders() {
  return {
    Accept: "application/json",
    "Content-Type": "application/json",
    "Accept-Language": currentAcceptLanguage(),
  };
}

export const authClient = axios.create({
  baseURL: AUTH_API_URL,
  headers: jsonHeaders(),
});

let refreshPromise: Promise<AuthSession | { error: string }> | null = null;

export async function refreshSession(refreshTokenValue?: string | null) {
  if (refreshPromise) return refreshPromise;

  const tokenToUse =
    refreshTokenValue || useAuthStore.getState().getRefreshToken();

  refreshPromise = (async () => {
    try {
      const response = await axios.post<AuthSession>(
        `${AUTH_API_URL}/api/auth/refresh`,
        { refreshToken: tokenToUse },
        { headers: jsonHeaders() },
      );

      const session = response.data;
      if (!session?.accessToken || !session.refreshToken) {
        useAuthStore.getState().clearAuth();
        return { error: "Invalid refresh token response" };
      }

      useAuthStore.getState().setTokens({
        accessToken: session.accessToken,
        refreshToken: session.refreshToken,
        expires: session.expiresIn * 1000,
        tokenTimestamp: Date.now(),
      });

      if (session.user) {
        useAuthStore.getState().setUser(session.user);
      }

      return session;
    } catch (error) {
      useAuthStore.getState().clearAuth();
      const err = error as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      return {
        error: err.response?.data?.message || err.message || "Refresh failed",
      };
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export function isTokenExpired() {
  return useAuthStore.getState().isTokenExpired();
}

export function getValidAuthHeader() {
  const token = useAuthStore.getState().getAccessToken();
  if (!token) throw new Error("No access token available");

  return { Authorization: `Bearer ${token}` };
}

export async function ensureValidAccessToken() {
  if (isTokenExpired()) {
    const currentRefresh = useAuthStore.getState().getRefreshToken();
    if (!currentRefresh) throw new Error("No refresh token found");
    const result = await refreshSession(currentRefresh);
    if ("error" in result) {
      throw new Error(result.error);
    }
  }
  return getValidAuthHeader();
}

authClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    config.headers.set("Accept-Language", currentAcceptLanguage());

    if (config.skipAuth) {
      return config;
    }

    try {
      const headers = await ensureValidAccessToken();
      Object.assign(config.headers, headers);
    } catch {
      // Let the request proceed; callers handle a missing session.
    }

    return config;
  },
);
