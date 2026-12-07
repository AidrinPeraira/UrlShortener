import { LinkStatus } from '@url-shortener/shared';

/** Domain entity for a shortened link. Pure business logic — no framework dependencies. */
export class LinkEntity {
  private constructor(
    private readonly id: string | null,
    private readonly userId: string,
    private readonly longUrl: string,
    private shortCode: string | null,
    private status: LinkStatus,
    private readonly createdAt: Date,
    private readonly expiresAt: Date | null,
    private deletedAt: Date | null,
  ) {}

  /**
   * Creates a new link before persistence. ID and shortCode are null until the DB assigns them.
   * @param input.userId - Owner's user ID
   * @param input.longUrl - Validated long URL string
   * @param input.expiresAt - Optional expiration date
   * @returns A new LinkEntity without id or shortCode
   */
  static create(input: {
    userId: string;
    longUrl: string;
    expiresAt?: Date;
  }): LinkEntity {
    return new LinkEntity(
      null,
      input.userId,
      input.longUrl,
      null,
      LinkStatus.ACTIVE,
      new Date(),
      input.expiresAt ?? null,
      null,
    );
  }

  /**
   * Hydrates a LinkEntity from persisted data. No defaults or validation applied.
   * @param data - All link fields as stored in the database
   * @returns A LinkEntity matching the persisted state exactly
   */
  static reconstitute(data: {
    id: string;
    userId: string;
    longUrl: string;
    shortCode: string;
    status: LinkStatus;
    createdAt: Date;
    expiresAt: Date | null;
    deletedAt: Date | null;
  }): LinkEntity {
    return new LinkEntity(
      data.id,
      data.userId,
      data.longUrl,
      data.shortCode,
      data.status,
      data.createdAt,
      data.expiresAt,
      data.deletedAt,
    );
  }

  /** @returns Database ID (bigint as string), or `null` for unpersisted links */
  getId(): string | null {
    return this.id;
  }

  /** @returns Owner's user ID */
  getUserId(): string {
    return this.userId;
  }

  /** @returns The original long URL */
  getLongUrl(): string {
    return this.longUrl;
  }

  /** @returns Base62-encoded short code, or `null` before persistence */
  getShortCode(): string | null {
    return this.shortCode;
  }

  /** @returns Current link status — `active` or `inactive` */
  getStatus(): LinkStatus {
    return this.status;
  }

  /** @returns When the link was created */
  getCreatedAt(): Date {
    return this.createdAt;
  }

  /** @returns When the link expires, or `null` for no expiration */
  getExpiresAt(): Date | null {
    return this.expiresAt;
  }

  /** @returns When the link was soft-deleted, or `null` if not deleted */
  getDeletedAt(): Date | null {
    return this.deletedAt;
  }

  /** Marks the link as active. */
  activate(): void {
    this.status = LinkStatus.ACTIVE;
  }

  /** Marks the link as inactive. */
  deactivate(): void {
    this.status = LinkStatus.INACTIVE;
  }

  /** Soft-deletes the link by setting deletedAt to now. */
  softDelete(): void {
    this.deletedAt = new Date();
    this.status = LinkStatus.INACTIVE;
  }
}
