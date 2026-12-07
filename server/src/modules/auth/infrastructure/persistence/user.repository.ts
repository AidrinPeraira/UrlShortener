import { ConflictException, Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import { AuthProvider, AccountStatus } from '@url-shortener/shared';
import type { Database } from '../../../../db/database.js';
import { users } from '../../../../db/schema.js';
import type { UserRow } from '../../../../db/schema.js';
import { UserEntity } from '../../domain/entities/user.entity.js';
import { IUserRepository } from '../../application/interfaces/repositories/user-repository.interface.js';

/**
 * Drizzle-backed implementation of {@link IUserRepository}.
 */
@Injectable()
export class UserRepository extends IUserRepository {
  constructor(@InjectDrizzle() private readonly db: Database) {
    super();
  }

  /**
   * @param id - The user's UUID
   * @returns The matching UserEntity, or `null` if not found
   */
  async findById(id: string): Promise<UserEntity | null> {
    const [row] = await this.db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    return row ? UserRepository.toDomain(row) : null;
  }

  /**
   * @param email - The email to search for
   * @returns The matching UserEntity, or `null` if not found
   */
  async findByEmail(email: string): Promise<UserEntity | null> {
    const [row] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    return row ? UserRepository.toDomain(row) : null;
  }

  /**
   * @param user - The UserEntity to persist
   * @throws ConflictException if the email is already registered
   */
  async save(user: UserEntity): Promise<void> {
    try {
      await this.db.insert(users).values({
        id: user.getId(),
        name: user.getName(),
        email: user.getEmail(),
        passwordHash: user.getPasswordHash(),
        authProvider: user.getAuthProvider(),
        accountStatus: user.getAccountStatus(),
        isVerified: user.getIsVerified(),
        createdAt: user.getCreatedAt(),
        updatedAt: user.getUpdatedAt(),
      });
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException('Email already registered');
      }
      throw error;
    }
  }

  /**
   * @param userId - The user's ID to mark as verified
   */
  async markEmailVerified(userId: string): Promise<void> {
    await this.db
      .update(users)
      .set({ isVerified: true, updatedAt: new Date() })
      .where(eq(users.id, userId));
  }

  /**
   * @param userId - The user's ID
   * @param passwordHash - The new hashed password
   */
  async updatePassword(userId: string, passwordHash: string): Promise<void> {
    await this.db
      .update(users)
      .set({ passwordHash, updatedAt: new Date() })
      .where(eq(users.id, userId));
  }

  /** Maps a database row to a domain entity. */
  private static toDomain(row: UserRow): UserEntity {
    return UserEntity.reconstitute({
      id: row.id,
      name: row.name,
      email: row.email,
      passwordHash: row.passwordHash,
      authProvider: row.authProvider as AuthProvider,
      accountStatus: row.accountStatus as AccountStatus,
      isVerified: row.isVerified,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }
}

/** Walks the error cause chain to detect a Postgres unique violation (code 23505). */
function isUniqueViolation(error: unknown): boolean {
  for (
    let e = error as { code?: string; cause?: unknown } | undefined;
    e;
    e = e.cause as typeof e
  ) {
    if (e.code === '23505') return true;
  }
  return false;
}
