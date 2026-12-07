import { z } from 'zod';

/** Zod schema for the login request body. */
export const loginSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(1).max(128),
});
