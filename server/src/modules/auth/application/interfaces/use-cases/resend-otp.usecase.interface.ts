import { ResendOtpInput } from '../../dtos/resend-otp.dto.js';

/**
 * Resends the OTP verification email. Rate-limited.
 * Returns successfully even if the email doesn't exist (prevents enumeration).
 */
export abstract class IResendOtpUseCase {
  /**
   * @param input - Email address to resend the OTP to
   */
  abstract execute(input: ResendOtpInput): Promise<void>;
}
