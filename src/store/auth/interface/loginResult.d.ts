export interface LoginResult {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user?: {
    id: string;
    email: string;
    name?: string;
    firstName: string;
    lastName: string;
    role?: string;
    isMainAdmin?: boolean;
    floorSlugs?: string[];
  };
}
