/**
 * Abstract contract for password hashing.
 * Implemented in the infrastructure layer (e.g. bcrypt, argon2).
 */
export abstract class IHasherService {
  /**
   * Hashes a plain-text password.
   * @param plain - The raw password to hash
   * @returns The hashed string
   */
  abstract hash(plain: string): Promise<string>;

  /**
   * Compares a plain-text password against a hash.
   * @param plain - The raw password to check
   * @param hashed - The stored hash to compare against
   * @returns `true` if the password matches the hash
   */
  abstract compare(plain: string, hashed: string): Promise<boolean>;
}
