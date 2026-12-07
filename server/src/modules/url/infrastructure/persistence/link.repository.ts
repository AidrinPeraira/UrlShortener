import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, count, eq, ilike, isNull, sql } from 'drizzle-orm';
import { LinkStatus } from '@url-shortener/shared';
import type { Database } from '../../../../db/database.js';
import { links } from '../../../../db/schema.js';
import type { LinkRow } from '../../../../db/schema.js';
import { LinkEntity } from '../../domain/entities/link.entity.js';
import { ShortCode } from '../../domain/value-objects/short-code.vo.js';
import { ILinkRepository } from '../../application/interfaces/repositories/link-repository.interface.js';

/**
 * Drizzle-backed implementation of {@link ILinkRepository}.
 */
@Injectable()
export class LinkRepository extends ILinkRepository {
  constructor(@InjectDrizzle() private readonly db: Database) {
    super();
  }

  private static readonly MAX_RETRIES = 5;

  /**
   * Generates a random short code, inserts the link in one step, and retries on collision.
   * @param link - The LinkEntity to persist
   * @returns The generated ID and short code
   */
  async save(link: LinkEntity): Promise<{ id: string; shortCode: string }> {
    for (let attempt = 0; attempt < LinkRepository.MAX_RETRIES; attempt++) {
      const { id, code } = ShortCode.generate();

      try {
        await this.db.insert(links).values({
          id,
          userId: link.getUserId(),
          longUrl: link.getLongUrl(),
          shortCode: code,
          status: link.getStatus(),
          createdAt: link.getCreatedAt(),
          expiresAt: link.getExpiresAt(),
        });

        return { id: id.toString(), shortCode: code };
      } catch (error: unknown) {
        const isUniqueViolation =
          error instanceof Error && 'code' in error && (error as { code: string }).code === '23505';
        if (!isUniqueViolation || attempt === LinkRepository.MAX_RETRIES - 1) {
          throw error;
        }
      }
    }

    throw new Error('Failed to generate a unique short code');
  }

  /**
   * @param id - The link's database ID (bigint as string)
   * @param userId - The owner's user ID
   * @returns The matching LinkEntity, or `null` if not found or soft-deleted
   */
  async findById(id: string, userId: string): Promise<LinkEntity | null> {
    const [row] = await this.db
      .select()
      .from(links)
      .where(
        and(
          eq(links.id, BigInt(id)),
          eq(links.userId, userId),
          isNull(links.deletedAt),
        ),
      )
      .limit(1);

    return row ? LinkRepository.toDomain(row) : null;
  }

  /**
   * @param userId - The owner's user ID
   * @param opts - Pagination and filter options
   * @returns Paginated link entities and total count
   */
  async findByUserId(
    userId: string,
    opts: { page: number; limit: number; status?: LinkStatus; search?: string },
  ): Promise<{ data: LinkEntity[]; total: number }> {
    const conditions = [eq(links.userId, userId), isNull(links.deletedAt)];

    if (opts.status) {
      conditions.push(eq(links.status, opts.status));
    }
    if (opts.search) {
      conditions.push(ilike(links.longUrl, `%${opts.search}%`));
    }

    const where = and(...conditions);
    const offset = (opts.page - 1) * opts.limit;

    const [rows, [{ total }]] = await Promise.all([
      this.db
        .select()
        .from(links)
        .where(where)
        .orderBy(sql`${links.createdAt} DESC`)
        .limit(opts.limit)
        .offset(offset),
      this.db
        .select({ total: count() })
        .from(links)
        .where(where),
    ]);

    return {
      data: rows.map(LinkRepository.toDomain),
      total,
    };
  }

  /**
   * Updates a link's mutable fields (status, deletedAt).
   * @param link - The LinkEntity with updated state
   */
  async update(link: LinkEntity): Promise<void> {
    await this.db
      .update(links)
      .set({
        status: link.getStatus(),
        deletedAt: link.getDeletedAt(),
      })
      .where(eq(links.id, BigInt(link.getId()!)));
  }

  /** Maps a database row to a domain entity. */
  private static toDomain(row: LinkRow): LinkEntity {
    return LinkEntity.reconstitute({
      id: row.id.toString(),
      userId: row.userId,
      longUrl: row.longUrl,
      shortCode: row.shortCode!,
      status: row.status as LinkStatus,
      createdAt: row.createdAt,
      expiresAt: row.expiresAt,
      deletedAt: row.deletedAt,
    });
  }
}
