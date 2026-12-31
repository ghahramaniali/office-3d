"use client";

import { useQuery } from "@tanstack/react-query";
import { useGenericMutation } from "@/utils/reactQuery";
import { userKeys } from "./userKeys";
import { createUser, getUserById, getUsers, updateUser } from "./usersApi";
import type { CreateUserInput, ManagedUser, UpdateUserInput } from "./usersTypes";

export function useGetUsers(enabled = true) {
  return useQuery<ManagedUser[]>({
    queryKey: userKeys.list(),
    queryFn: getUsers,
    enabled,
    staleTime: 0,
    gcTime: 0,
  });
}

export function useGetUserById(id?: string | null) {
  return useQuery<ManagedUser>({
    queryKey: userKeys.detail(id ?? ""),
    queryFn: () => getUserById(id!),
    enabled: Boolean(id),
    staleTime: 0,
    gcTime: Infinity,
  });
}

export function useCreateUser() {
  return useGenericMutation<ManagedUser, CreateUserInput>({
    queryKey: userKeys.all,
    mutationFn: async (input) => {
      if (!input?.name || !input.email || !input.password || !input.role) {
        throw new Error("Name, email, password, and role are required");
      }
      return createUser(input);
    },
  });
}

export function useUpdateUser() {
  return useGenericMutation<ManagedUser, UpdateUserInput>({
    queryKey: userKeys.all,
    mutationFn: async (input, params) => {
      const id =
        params?.routeParams && "id" in params.routeParams
          ? String((params.routeParams as { id: string }).id)
          : "";
      if (!id || !input) {
        throw new Error("User id and details are required");
      }
      return updateUser(id, input);
    },
  });
}
