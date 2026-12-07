import type { AuthProvider, AccountStatus } from '@url-shortener/shared';

export interface ProfileOutput {
  id: string;
  name: string;
  email: string;
  isVerified: boolean;
  authProvider: AuthProvider;
  accountStatus: AccountStatus;
  createdAt: Date;
}
