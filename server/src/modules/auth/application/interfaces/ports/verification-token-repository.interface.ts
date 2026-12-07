import { TokenType } from '@url-shortener/shared';

/**
 * Abstract persistence contract for verification tokens (OTP and password reset).
 * Implemented in the infrastructure layer.
 */
export abstract class IVerificationTokenRepository {
  /**
   * Stores a hashed token for a user, replacing any existing token of the same type.
   * @param input - User ID, hashed token, type, and expiry
   */
  abstract save(input: {
    userId: string;
    tokenHash: string;
    type: TokenType;
    expiresAt: Date;
  }): Promise<void>;

  /**
   * Finds a valid (non-expired) token for a user by type.
   * @param userId - The user's ID
   * @param type - The token type to look up
   * @returns The token hash and expiry, or `null` if none exists or it's expired
   */
  abstract findValidToken(
    userId: string,
    type: TokenType,
  ): Promise<{ tokenHash: string; expiresAt: Date } | null>;

  /**
   * Deletes all tokens of a given type for a user (cleanup after verification).
   * @param userId - The user's ID
   * @param type - The token type to delete
   */
  abstract deleteByUserAndType(
    userId: string,
    type: TokenType,
  ): Promise<void>;
}
