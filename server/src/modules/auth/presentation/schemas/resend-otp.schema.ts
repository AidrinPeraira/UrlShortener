import { z } from 'zod';

/** Zod schema for the resend-otp request body. */
export const resendOtpSchema = z.object({
  email: z.string().trim().email().max(255),
});
