export type UserRole = "Admin" | "User";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  isMainAdmin: boolean;
  floorSlugs: string[];
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: AuthUser;
}

export interface LogoutInput {
  refreshToken: string | null;
}
