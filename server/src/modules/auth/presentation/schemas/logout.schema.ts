import { z } from 'zod';

/** Zod schema for the logout request body. */
export const logoutSchema = z.object({
  refreshToken: z.string().min(1),
});
