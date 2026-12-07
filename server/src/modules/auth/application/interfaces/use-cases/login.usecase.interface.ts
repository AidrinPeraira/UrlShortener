import type { LoginInput, LoginOutput } from '../../dtos/login.dto.js';

/**
 * Abstract contract for the login use case.
 */
export abstract class ILoginUseCase {
  /**
   * Authenticates a user and issues an access/refresh token pair.
   * @param input - Login credentials (email, password)
   * @returns Token pair and basic user info
   */
  abstract execute(input: LoginInput): Promise<LoginOutput>;
}
