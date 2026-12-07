import { z } from 'zod';

export const createLinkSchema = z.object({
  longUrl: z.string().trim().url().max(2048),
  expiresAt: z.string().datetime().optional(),
});
