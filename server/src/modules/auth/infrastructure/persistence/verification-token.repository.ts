import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, gt } from 'drizzle-orm';
import { TokenType } from '@url-shortener/shared';
import type { Database } from '../../../../db/database.js';
import { verificationTokens } from '../../../../db/schema.js';
import { IVerificationTokenRepository } from '../../application/interfaces/ports/verification-token-repository.interface.js';

/**
 * Drizzle-backed implementation of {@link IVerificationTokenRepository}.
 */
@Injectable()
export class VerificationTokenRepository extends IVerificationTokenRepository {
  constructor(@InjectDrizzle() private readonly db: Database) {
    super();
  }

  /** @param input - Token data to persist */
  async save(input: {
    userId: string;
    tokenHash: string;
    type: TokenType;
    expiresAt: Date;
  }): Promise<void> {
    await this.db.insert(verificationTokens).values({
      userId: input.userId,
      tokenHash: input.tokenHash,
      type: input.type,
      expiresAt: input.expiresAt,
    });
  }

  /**
   * @param userId - The user's ID
   * @param type - Token type to look up
   * @returns The token hash and expiry, or `null` if none is valid
   */
  async findValidToken(
    userId: string,
    type: TokenType,
  ): Promise<{ tokenHash: string; expiresAt: Date } | null> {
    const [row] = await this.db
      .select({
        tokenHash: verificationTokens.tokenHash,
        expiresAt: verificationTokens.expiresAt,
      })
      .from(verificationTokens)
      .where(
        and(
          eq(verificationTokens.userId, userId),
          eq(verificationTokens.type, type),
          gt(verificationTokens.expiresAt, new Date()),
        ),
      )
      .limit(1);

    return row ?? null;
  }

  /**
   * @param tokenHash - The hashed token to look up
   * @param type - The token type to match
   * @returns The owning user ID, or `null` if not found or expired
   */
  async findByTokenHash(
    tokenHash: string,
    type: TokenType,
  ): Promise<{ userId: string } | null> {
    const [row] = await this.db
      .select({ userId: verificationTokens.userId })
      .from(verificationTokens)
      .where(
        and(
          eq(verificationTokens.tokenHash, tokenHash),
          eq(verificationTokens.type, type),
          gt(verificationTokens.expiresAt, new Date()),
        ),
      )
      .limit(1);

    return row ?? null;
  }

  /**
   * @param userId - The user's ID
   * @param type - Token type to delete
   */
  async deleteByUserAndType(
    userId: string,
    type: TokenType,
  ): Promise<void> {
    await this.db
      .delete(verificationTokens)
      .where(
        and(
          eq(verificationTokens.userId, userId),
          eq(verificationTokens.type, type),
        ),
      );
  }
}
