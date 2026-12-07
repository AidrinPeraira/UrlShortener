import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import {
  AuthenticationStorage,
  type RefreshTokenStore,
  type RefreshTokenRecord,
} from '@nestjs/authentication';
import { and, eq, isNull, lt } from 'drizzle-orm';

import type { Database } from '../../../../db/database.js';
import { refreshTokens } from '../../../../db/schema.js';

/**
 * Drizzle-backed implementation of {@link RefreshTokenStore}.
 * Registered with {@link AuthenticationStorage} so `@nestjs/authentication`
 * persists refresh tokens in Postgres instead of in-memory.
 */
@Injectable()
export class DrizzleRefreshTokenStore implements RefreshTokenStore {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ refreshTokens: this });
  }

  /** @param id - The refresh token ID */
  async getRefreshToken(
    id: string,
  ): Promise<Omit<RefreshTokenRecord, 'revoked'> | undefined> {
    const [row] = await this.db
      .select()
      .from(refreshTokens)
      .where(eq(refreshTokens.id, id))
      .limit(1);

    if (!row) return undefined;

    return {
      id: row.id,
      familyId: row.familyId,
      userId: row.userId,
      createdAt: row.createdAt,
      expiresAt: row.expiresAt,
      familyExpiresAt: row.familyExpiresAt,
      usedAt: row.usedAt ?? undefined,
    };
  }

  /** @param record - The refresh token record to persist */
  async saveRefreshToken(record: RefreshTokenRecord): Promise<void> {
    await this.db.insert(refreshTokens).values({
      id: record.id,
      familyId: record.familyId,
      userId: record.userId,
      createdAt: record.createdAt,
      expiresAt: record.expiresAt,
      familyExpiresAt: record.familyExpiresAt,
      usedAt: record.usedAt ?? null,
      revoked: false,
    });

    await this.db
      .delete(refreshTokens)
      .where(lt(refreshTokens.familyExpiresAt, new Date()));
  }

  /**
   * Atomically marks a refresh token as used. Returns false if already used (prevents replay).
   * @param id - The refresh token ID
   * @param at - The timestamp to record
   */
  async markRefreshTokenUsed(id: string, at: Date): Promise<boolean> {
    const updated = await this.db
      .update(refreshTokens)
      .set({ usedAt: at })
      .where(and(eq(refreshTokens.id, id), isNull(refreshTokens.usedAt)))
      .returning({ id: refreshTokens.id });

    return updated.length === 1;
  }

  /** @param familyId - The token family to revoke */
  async revokeRefreshTokenFamily(familyId: string): Promise<void> {
    await this.db
      .update(refreshTokens)
      .set({ revoked: true })
      .where(eq(refreshTokens.familyId, familyId));
  }

  /** @param familyId - The token family to check */
  async isRefreshTokenFamilyRevoked(familyId: string): Promise<boolean> {
    const [row] = await this.db
      .select({ id: refreshTokens.id })
      .from(refreshTokens)
      .where(
        and(
          eq(refreshTokens.familyId, familyId),
          eq(refreshTokens.revoked, true),
        ),
      )
      .limit(1);

    return !!row;
  }

  /** @param userId - The user whose refresh tokens to revoke */
  async revokeUserRefreshTokens(userId: string): Promise<void> {
    await this.db
      .update(refreshTokens)
      .set({ revoked: true })
      .where(eq(refreshTokens.userId, userId));
  }
}
