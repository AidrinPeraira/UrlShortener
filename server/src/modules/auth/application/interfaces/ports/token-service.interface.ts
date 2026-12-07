/**
 * Represents an issued access/refresh token pair.
 */
export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

/**
 * Abstract contract for issuing, refreshing and revoking auth tokens.
 */
export abstract class ITokenService {
  /**
   * Issues a new access/refresh token pair for a user.
   * @param userId - The user's ID to encode in the token
   * @returns A signed token pair
   */
  abstract issue(userId: string): Promise<TokenPair>;

  /**
   * Exchanges a valid refresh token for a new token pair (rotation).
   * @param refreshToken - The current refresh token
   * @returns A fresh token pair; the old refresh token is invalidated
   */
  abstract refresh(refreshToken: string): Promise<TokenPair>;

  /**
   * Revokes a single refresh token.
   * @param refreshToken - The refresh token to revoke
   */
  abstract revoke(refreshToken: string): Promise<void>;
}
