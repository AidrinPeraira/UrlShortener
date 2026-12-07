/**
 * Value object for a validated email address.
 * Construction succeeds only if the format is valid — if you have an Email instance, it's valid.
 */
export class Email {
  private static readonly EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  private constructor(private readonly email: string) {}

  /**
   * Creates a validated Email value object.
   * @param value - Raw email string
   * @returns A valid Email instance
   * @throws Error if the format is invalid
   */
  static create(value: string): Email {
    const trimmed = value.trim().toLowerCase();

    if (!trimmed) {
      throw new Error('Email cannot be empty');
    }

    if (!Email.EMAIL_REGEX.test(trimmed)) {
      throw new Error('Invalid email format');
    }

    return new Email(trimmed);
  }

  /** @returns The validated, normalised email string */
  getValue(): string {
    return this.email;
  }
}
