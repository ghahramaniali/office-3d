"use client";

import { useQuery } from "@tanstack/react-query";
import { useGenericMutation } from "@/utils/reactQuery";
import { authKeys } from "./authKeys";
import { getCurrentUser, login, logout } from "./authApi";
import type { AuthSession, AuthUser, LoginInput } from "./authTypes";

export function useGetCurrentUser(enabled = true) {
  return useQuery<AuthUser>({
    queryKey: authKeys.me(),
    queryFn: getCurrentUser,
    enabled,
    staleTime: 0,
    gcTime: Infinity,
  });
}

export function useLogin() {
  return useGenericMutation<AuthSession, LoginInput>({
    queryKey: authKeys.all,
    mutationFn: async (input) => {
      if (!input?.email || !input.password) {
        throw new Error("Login credentials are required");
      }
      return login(input);
    },
  });
}

export function useLogout() {
  return useGenericMutation<void, void>({
    queryKey: authKeys.all,
    mutationFn: async () => {
      await logout();
    },
  });
}
