export type { AuthSession, AuthUser, LoginInput } from "@/api/auth/authTypes";

export interface LoginResponse {
  success: boolean;
  error?: string;
}
