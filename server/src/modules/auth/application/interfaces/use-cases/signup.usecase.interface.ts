import type { SignupInput } from '@url-shortener/shared';

/**
 * Registers a new local user and triggers OTP email verification.
 * Implemented in the infrastructure/application layer.
 */
export abstract class ISignupUseCase {
  /**
   * @param input - Name, email and plain-text password for the new account
   * @throws If the email is already registered or validation fails
   */
  abstract execute(input: SignupInput): Promise<void>;
}
