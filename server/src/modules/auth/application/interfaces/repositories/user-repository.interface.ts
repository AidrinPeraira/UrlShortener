import { UserEntity } from '../../../domain/entities/user.entity.js';

/**
 * Abstract persistence contract for users.
 * Implemented in the infrastructure layer — domain code depends only on this interface.
 */
export abstract class IUserRepository {
  /**
   * Finds a user by their ID.
   * @param id - The user's UUID
   * @returns The matching UserEntity, or `null` if not found
   */
  abstract findById(id: string): Promise<UserEntity | null>;

  /**
   * Finds a user by their email address.
   * @param email - The email to search for
   * @returns The matching UserEntity, or `null` if not found
   */
  abstract findByEmail(email: string): Promise<UserEntity | null>;

  /**
   * Persists a user entity.
   * @param user - The UserEntity to save
   */
  abstract save(user: UserEntity): Promise<void>;

  /**
   * Marks a user's email as verified.
   * @param userId - The user's ID
   */
  abstract markEmailVerified(userId: string): Promise<void>;

  /**
   * Updates a user's password hash.
   * @param userId - The user's ID
   * @param passwordHash - The new hashed password
   */
  abstract updatePassword(userId: string, passwordHash: string): Promise<void>;
}
