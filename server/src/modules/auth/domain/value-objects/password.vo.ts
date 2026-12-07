/**
 * Value object for a validated plain-text password.
 * Enforces strength rules before hashing. Use in the application layer, not the entity.
 */
export class Password {
  private static readonly MIN_LENGTH = 8;
  private static readonly MAX_LENGTH = 72;
  private static readonly HAS_UPPERCASE = /[A-Z]/;
  private static readonly HAS_LOWERCASE = /[a-z]/;
  private static readonly HAS_NUMBER = /\d/;
  private static readonly HAS_SPECIAL = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/;

  private constructor(private readonly password: string) {}

  /**
   * Creates a validated Password value object.
   * @param value - Raw plain-text password
   * @returns A valid Password instance
   * @throws Error if the password does not meet strength requirements
   */
  static create(value: string): Password {
    if (!value || value.length < Password.MIN_LENGTH) {
      throw new Error(
        `Password must be at least ${Password.MIN_LENGTH} characters`,
      );
    }

    if (value.length > Password.MAX_LENGTH) {
      throw new Error(
        `Password must be at most ${Password.MAX_LENGTH} characters`,
      );
    }

    if (!Password.HAS_UPPERCASE.test(value)) {
      throw new Error('Password must contain at least one uppercase letter');
    }

    if (!Password.HAS_LOWERCASE.test(value)) {
      throw new Error('Password must contain at least one lowercase letter');
    }

    if (!Password.HAS_NUMBER.test(value)) {
      throw new Error('Password must contain at least one number');
    }

    if (!Password.HAS_SPECIAL.test(value)) {
      throw new Error('Password must contain at least one special character');
    }

    return new Password(value);
  }

  /** @returns The validated plain-text password (hash before persisting) */
  getValue(): string {
    return this.password;
  }
}
