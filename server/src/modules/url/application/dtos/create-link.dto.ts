import type { CreateLinkInput as CreateLinkBody } from '@url-shortener/shared';

export type { CreateLinkOutput } from '@url-shortener/shared';

export interface CreateLinkInput extends CreateLinkBody {
  userId: string;
}
