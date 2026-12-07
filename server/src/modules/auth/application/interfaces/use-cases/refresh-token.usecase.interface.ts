import type { TokenPair } from '../ports/token-service.interface.js';
import type { RefreshTokenInput } from '../../dtos/refresh-token.dto.js';

/**
 * Abstract contract for the refresh-token use case.
 */
export abstract class IRefreshTokenUseCase {
  /**
   * Exchanges a valid refresh token for a new access/refresh pair.
   * @param input - The current refresh token
   * @returns A fresh token pair
   */
  abstract execute(input: RefreshTokenInput): Promise<TokenPair>;
}
