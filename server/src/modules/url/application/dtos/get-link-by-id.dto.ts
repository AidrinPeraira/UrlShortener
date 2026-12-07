import type { GetLinkByIdQuery } from '@url-shortener/shared';

export type { LinkDetailOutput } from '@url-shortener/shared';

export interface GetLinkByIdInput extends GetLinkByIdQuery {
  id: string;
  userId: string;
}
