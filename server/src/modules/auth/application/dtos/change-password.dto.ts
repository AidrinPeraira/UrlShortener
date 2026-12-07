import type { ChangePasswordInput as ChangePasswordBody } from '@url-shortener/shared';

export interface ChangePasswordInput extends ChangePasswordBody {
  userId: string;
}
