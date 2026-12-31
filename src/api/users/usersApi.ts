import { ApiRoutes, ApiUtility, unwrapData, unwrapList } from "@/utils/api";
import type { CreateUserInput, ManagedUser, UpdateUserInput } from "./usersTypes";

export async function getUsers(): Promise<ManagedUser[]> {
  const response = await ApiUtility.get<ManagedUser[] | { data: ManagedUser[] }>(
    ApiRoutes.users,
  );
  return unwrapList<ManagedUser>(response.data);
}

export async function getUserById(id: string): Promise<ManagedUser> {
  const response = await ApiUtility.get<ManagedUser>(ApiRoutes.userById, {
    routeParams: { id },
  });
  return unwrapData<ManagedUser>(response.data);
}

export async function createUser(input: CreateUserInput): Promise<ManagedUser> {
  const response = await ApiUtility.post<ManagedUser>(ApiRoutes.users, input);
  return unwrapData<ManagedUser>(response.data);
}

export async function updateUser(id: string, input: UpdateUserInput): Promise<ManagedUser> {
  const response = await ApiUtility.put<ManagedUser>(ApiRoutes.userById, input, {
    routeParams: { id },
  });
  return unwrapData<ManagedUser>(response.data);
}
