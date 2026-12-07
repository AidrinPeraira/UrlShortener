import { z } from 'zod';
import { LinkStatus } from '@url-shortener/shared';

export const getLinksSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  status: z.nativeEnum(LinkStatus).optional(),
  search: z.string().trim().max(255).optional(),
});
