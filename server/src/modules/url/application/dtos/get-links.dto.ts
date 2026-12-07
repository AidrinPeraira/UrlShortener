import type { GetLinksInput as GetLinksQuery } from '@url-shortener/shared';

export type { LinkItemOutput, GetLinksOutput } from '@url-shortener/shared';

export interface GetLinksInput extends GetLinksQuery {
  userId: string;
}
