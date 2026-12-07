import { z } from 'zod';

/** Zod schema for the verify-otp request body. */
export const verifyOtpSchema = z.object({
  email: z.string().trim().email().max(255),
  otp: z.string().length(6),
});
