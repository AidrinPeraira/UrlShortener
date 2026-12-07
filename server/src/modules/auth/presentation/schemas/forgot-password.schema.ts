import { z } from 'zod';

/** Zod schema for the forgot-password request body. */
export const forgotPasswordSchema = z.object({
  email: z.string().trim().email().max(255),
});
