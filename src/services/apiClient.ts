"use client";

import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { getAppConfig } from "@/config/hook/configHook";
import { useAuthStore } from "@/store/auth";
import type { LoginResult } from "@/store/auth/interface/loginResult";
import { ApiRoutes } from "@/utils/api/routes";

declare module "axios" {
  export interface AxiosRequestConfig {
    skipAuth?: boolean;
    _retry?: boolean;
  }
}

function currentAcceptLanguage() {
  if (typeof document !== "undefined" && document.documentElement.lang === "en") {
    return "en";
  }
  return "fa";
}

function loginPath() {
  const locale = currentAcceptLanguage();
  return `/${locale}/login`;
}

export const apiClient = axios.create({
  baseURL: getAppConfig().apiServer.url,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

let refreshPromise: Promise<string | null> | null = null;

export async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const refreshToken = useAuthStore.getState().refreshToken;
    if (!refreshToken) return null;

    try {
      const response = await axios.post<LoginResult>(
        `${getAppConfig().apiServer.url}/${ApiRoutes.refresh}`,
        { refreshToken },
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "Accept-Language": currentAcceptLanguage(),
          },
        },
      );

      const session = response.data;
      if (!session?.accessToken || !session.refreshToken) {
        return null;
      }

      useAuthStore.getState().setLogin({
        token: session.accessToken,
        refreshToken: session.refreshToken,
        expiresIn: session.expiresIn,
        role: session.user?.role ?? useAuthStore.getState().role,
      });

      return session.accessToken;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function ensureValidAccessToken() {
  const { token, isTokenExpired } = useAuthStore.getState();
  if (token && !isTokenExpired()) {
    return token;
  }
  return refreshAccessToken();
}

function clearSessionAndRedirect() {
  useAuthStore.getState().reset();
  if (typeof window !== "undefined" && !window.location.pathname.endsWith("/login")) {
    window.location.href = loginPath();
  }
}

apiClient.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  config.headers.set("Accept-Language", currentAcceptLanguage());

  if (config.skipAuth) {
    return config;
  }

  const token = await ensureValidAccessToken();
  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config;
    if (!original || original.skipAuth || original._retry || error.response?.status !== 401) {
      return Promise.reject(error);
    }

    original._retry = true;
    const token = await refreshAccessToken();
    if (!token) {
      clearSessionAndRedirect();
      return Promise.reject(error);
    }

    original.headers.set("Authorization", `Bearer ${token}`);
    return apiClient(original);
  },
);
