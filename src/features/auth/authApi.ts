import { authClient } from "@/lib/http/authClient";
import { useAuthStore } from "@/features/auth/authStore";
import type { AuthSession, AuthUser } from "@/types/auth";

export const authRoutes = {
  login: "/api/auth/login",
  refresh: "/api/auth/refresh",
  me: "/api/auth/me",
  logout: "/api/auth/logout",
} as const;

const LOGIN_TIMEOUT_MS = 15_000;

interface LoginCredentials {
  email: string;
  password: string;
}

function saveSession(session: AuthSession) {
  useAuthStore.getState().setAuthData({
    accessToken: session.accessToken,
    refreshToken: session.refreshToken,
    expires: session.expiresIn * 1000,
  });
  useAuthStore.getState().setUser(session.user);
}

export async function login(credentials: LoginCredentials) {
  const response = await authClient.post<AuthSession>(
    authRoutes.login,
    {
      email: credentials.email,
      password: credentials.password,
    },
    { skipAuth: true, timeout: LOGIN_TIMEOUT_MS },
  );

  const session = response.data;
  if (!session?.accessToken) {
    throw new Error("AUTH_INCOMPLETE");
  }

  saveSession(session);
  return session;
}

export async function getCurrentUser(): Promise<AuthUser> {
  const response = await authClient.get<AuthUser>(authRoutes.me);
  useAuthStore.getState().setUser(response.data);
  return response.data;
}

export async function logout() {
  try {
    const refreshToken = useAuthStore.getState().getRefreshToken();
    await authClient.post(authRoutes.logout, { refreshToken });
  } catch {
    // Still clear the local session if the API call fails.
  } finally {
    useAuthStore.getState().clearAuth();
  }
}

export const authApi = {
  login,
  getCurrentUser,
  logout,
};
