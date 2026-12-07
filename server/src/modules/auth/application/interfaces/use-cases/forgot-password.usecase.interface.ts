import type { ForgotPasswordInput } from '../../dtos/forgot-password.dto.js';

/**
 * Abstract contract for the forgot-password use case.
 */
export abstract class IForgotPasswordUseCase {
  /**
   * Sends a password reset email if the account exists. Succeeds silently otherwise.
   * @param input - The email address to send the reset link to
   */
  abstract execute(input: ForgotPasswordInput): Promise<void>;
}
