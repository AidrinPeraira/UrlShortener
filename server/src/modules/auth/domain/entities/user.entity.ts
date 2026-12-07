import { randomUUID } from 'node:crypto';
import { AuthProvider, AccountStatus } from '@url-shortener/shared';
import { Email } from '../value-objects/email.vo.js';

/** Domain entity for a user. Pure business logic — no framework dependencies. */
export class UserEntity {
  private constructor(
    private readonly id: string,
    private readonly name: string,
    private readonly email: string,
    private readonly passwordHash: string | null,
    private readonly authProvider: AuthProvider,
    private readonly accountStatus: AccountStatus,
    private readonly isVerified: boolean,
    private readonly createdAt: Date,
    private readonly updatedAt: Date,
  ) {}

  /**
   * Creates a new local user with default status, provider and verification state.
   * @param input.name - Display name
   * @param input.email - Validated Email value object (guarantees valid format)
   * @param input.passwordHash - Already-hashed password (hashing is the caller's responsibility)
   * @returns A new UserEntity with a generated UUID, `LOCAL` provider, `ACTIVE` status and `isVerified = false`
   */
  static create(input: {
    name: string;
    email: Email;
    passwordHash: string;
  }): UserEntity {
    const now = new Date();

    return new UserEntity(
      randomUUID(),
      input.name,
      input.email.getValue(),
      input.passwordHash,
      AuthProvider.LOCAL,
      AccountStatus.ACTIVE,
      false,
      now,
      now,
    );
  }

  /**
   * Hydrates a UserEntity from persisted data. No defaults or validation applied.
   * @param data - All user fields as stored in the database
   * @returns A UserEntity matching the persisted state exactly
   */
  static reconstitute(data: {
    id: string;
    name: string;
    email: string;
    passwordHash: string | null;
    authProvider: AuthProvider;
    accountStatus: AccountStatus;
    isVerified: boolean;
    createdAt: Date;
    updatedAt: Date;
  }): UserEntity {
    return new UserEntity(
      data.id,
      data.name,
      data.email,
      data.passwordHash,
      data.authProvider,
      data.accountStatus,
      data.isVerified,
      data.createdAt,
      data.updatedAt,
    );
  }

  /** @returns UUID primary key */
  getId(): string {
    return this.id;
  }

  /** @returns User's display name */
  getName(): string {
    return this.name;
  }

  /** @returns User's unique email address */
  getEmail(): string {
    return this.email;
  }

  /** @returns Hashed password, or `null` for OAuth-only users */
  getPasswordHash(): string | null {
    return this.passwordHash;
  }

  /** @returns Authentication method — `local` or `google` */
  getAuthProvider(): AuthProvider {
    return this.authProvider;
  }

  /** @returns Account status — `active` or `suspended` */
  getAccountStatus(): AccountStatus {
    return this.accountStatus;
  }

  /** @returns Whether the user's email has been verified */
  getIsVerified(): boolean {
    return this.isVerified;
  }

  /** @returns When the user was created */
  getCreatedAt(): Date {
    return this.createdAt;
  }

  /** @returns When the user was last updated */
  getUpdatedAt(): Date {
    return this.updatedAt;
  }
}
