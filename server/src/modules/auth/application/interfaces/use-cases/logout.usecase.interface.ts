import type { LogoutInput } from '../../dtos/logout.dto.js';

/**
 * Abstract contract for the logout use case.
 */
export abstract class ILogoutUseCase {
  /**
   * Revokes the user's refresh token.
   * @param input - The refresh token to revoke
   */
  abstract execute(input: LogoutInput): Promise<void>;
}
