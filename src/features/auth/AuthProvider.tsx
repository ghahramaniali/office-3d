"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { authApi } from "@/features/auth/authApi";
import { loginErrorMessage } from "@/features/auth/utils";
import { useI18n } from "@/i18n/I18nProvider";
import { useAuthStore } from "@/features/auth/authStore";
import type { AuthUser, LoginResponse } from "@/types/auth";

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<LoginResponse>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function waitForAuthHydration() {
  return new Promise<void>((resolve) => {
    if (useAuthStore.persist.hasHydrated()) {
      resolve();
      return;
    }
    const unsub = useAuthStore.persist.onFinishHydration(() => {
      unsub();
      resolve();
    });
  });
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const { dictionary } = useI18n();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const initAuth = async () => {
      try {
        await waitForAuthHydration();
        if (cancelled) return;

        const token = useAuthStore.getState().accessToken;
        if (token) {
          await authApi.getCurrentUser();
        }
      } catch (error) {
        console.error("Auth initialization error:", error);
        useAuthStore.getState().clearAuth();
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    initAuth();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const session = await authApi.login({ email, password });
      if (!session.accessToken) {
        return { success: false, error: dictionary.auth.invalidCredentials };
      }

      try {
        await authApi.getCurrentUser();
      } catch (profileError) {
        console.error("Profile fetch error:", profileError);
        useAuthStore.getState().setUser(
          session.user ?? {
            id: "",
            email,
            firstName: "",
            lastName: "",
          },
        );
      }

      return { success: true };
    } catch (error) {
      console.error("Login error:", error);
      return { success: false, error: loginErrorMessage(error, dictionary.auth) };
    }
  }, [dictionary]);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error("Logout error:", error);
      useAuthStore.getState().clearAuth();
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        loading,
        isAuthenticated: Boolean(accessToken),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
