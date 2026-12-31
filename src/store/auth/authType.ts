export interface AuthInitialDataType {
  token: string | null;
  refreshToken: string | null;
  expiresIn: number | null;
  tokenTimestamp: number | null;
  role: string | null;
}

export interface LoginPayload {
  token: string;
  refreshToken: string;
  expiresIn: number;
  role?: string | null;
}

export interface AuthStoreType extends AuthInitialDataType {
  setLogin: (payload: LoginPayload) => void;
  setLoginForSync: (payload: LoginPayload) => void;
  setRole: (role: string | null) => void;
  removeLogin: () => void;
  reset: () => void;
  isTokenExpired: () => boolean;
}
