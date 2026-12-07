import { z } from 'zod';
import { LinkStatus } from '../enums/index.js';

export const createLinkSchema = z.object({
  longUrl: z.string().trim().url().max(2048),
  expiresAt: z.string().datetime().optional(),
});
export type CreateLinkInput = z.infer<typeof createLinkSchema>;

export const getLinksSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  status: z.nativeEnum(LinkStatus).optional(),
  search: z.string().trim().max(255).optional(),
});
export type GetLinksInput = z.infer<typeof getLinksSchema>;

export const getLinkByIdQuerySchema = z.object({
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  granularity: z.enum(['day', 'hour']).default('day'),
});
export type GetLinkByIdQuery = z.infer<typeof getLinkByIdQuerySchema>;

export const linkIdSchema = z.string().regex(/^\d+$/, 'Link ID must be a numeric string');
