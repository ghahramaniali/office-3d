import { ApiRoutes, ApiUtility, unwrapData } from "@/utils/api";
import { useAuthStore } from "@/store/auth";
import type { AuthSession, AuthUser, LoginInput } from "./authTypes";

export async function login(input: LoginInput): Promise<AuthSession> {
  const response = await ApiUtility.post<AuthSession>(ApiRoutes.login, input, {
    isAnonymous: true,
    showError: false,
  });
  const session = unwrapData<AuthSession>(response.data);

  if (!session?.accessToken) {
    throw new Error("AUTH_INCOMPLETE");
  }

  useAuthStore.getState().setLogin({
    token: session.accessToken,
    refreshToken: session.refreshToken,
    expiresIn: session.expiresIn,
    role: session.user?.email ?? null,
  });

  return session;
}

export async function getCurrentUser(): Promise<AuthUser> {
  const response = await ApiUtility.get<AuthUser>(ApiRoutes.me);
  return unwrapData<AuthUser>(response.data);
}

export async function logout(): Promise<void> {
  const refreshToken = useAuthStore.getState().refreshToken;

  try {
    await ApiUtility.post(ApiRoutes.logout, { refreshToken }, { showError: false });
  } finally {
    ApiUtility.resetAllStore();
  }
}
