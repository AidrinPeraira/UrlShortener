import { VerifyOtpInput } from '../../dtos/verify-otp.dto.js';

/**
 * Verifies a user's email address using the OTP sent after signup.
 * Implemented in the infrastructure/application layer.
 */
export abstract class IVerifyOtpUseCase {
  /**
   * @param input - Email and OTP code to verify
   * @throws If the OTP is invalid, expired, or the email is not found
   */
  abstract execute(input: VerifyOtpInput): Promise<void>;
}
