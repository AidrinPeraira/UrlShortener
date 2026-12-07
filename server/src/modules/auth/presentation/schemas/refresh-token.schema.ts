import { z } from 'zod';

/** Zod schema for the refresh-token request body. */
export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});
