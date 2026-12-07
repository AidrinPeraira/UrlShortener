import type { AuthProvider, AccountStatus } from '../enums/index.js';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginOutput {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export interface ProfileOutput {
  id: string;
  name: string;
  email: string;
  isVerified: boolean;
  authProvider: AuthProvider;
  accountStatus: AccountStatus;
  createdAt: Date;
}
