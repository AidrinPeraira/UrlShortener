import { z } from 'zod';

/** Zod schema for the signup request body. */
export const signupSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(128),
});
