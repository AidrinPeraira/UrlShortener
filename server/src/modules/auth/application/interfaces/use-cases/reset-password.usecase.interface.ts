import type { ResetPasswordInput } from '@url-shortener/shared';

/**
 * Abstract contract for the reset-password use case.
 */
export abstract class IResetPasswordUseCase {
  /**
   * Validates the reset token and updates the user's password.
   * @param input - The reset token and new password
   */
  abstract execute(input: ResetPasswordInput): Promise<void>;
}
