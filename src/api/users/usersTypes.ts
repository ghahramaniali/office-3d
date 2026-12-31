import type { UserRole } from "@/api/auth/authTypes";

export interface ManagedUser {
  id: string;
  email: string;
  name: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  isMainAdmin: boolean;
  floorSlugs: string[];
}

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  floorSlugs: string[];
}

export interface UpdateUserInput {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  floorSlugs: string[];
}
