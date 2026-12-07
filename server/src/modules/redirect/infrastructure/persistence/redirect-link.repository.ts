import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, isNull, sql } from 'drizzle-orm';
import { LinkStatus } from '@url-shortener/shared';

import type { Database } from '../../../../db/database.js';
import { links } from '../../../../db/schema.js';
import { IRedirectLinkRepository } from '../../application/interfaces/repositories/redirect-link-repository.interface.js';

/**
 * Drizzle-backed implementation of {@link IRedirectLinkRepository}.
 */
@Injectable()
export class RedirectLinkRepository extends IRedirectLinkRepository {
  constructor(@InjectDrizzle() private readonly db: Database) {
    super();
  }

  /**
   * Finds the long URL for an active, non-expired, non-deleted short code.
   * @param shortCode - The Base62-encoded short code
   * @returns The link ID and long URL, or `null` if not resolvable
   */
  async findActiveByShortCode(
    shortCode: string,
  ): Promise<{ linkId: string; longUrl: string } | null> {
    const [row] = await this.db
      .select({ id: links.id, longUrl: links.longUrl })
      .from(links)
      .where(
        and(
          eq(links.shortCode, shortCode),
          eq(links.status, LinkStatus.ACTIVE),
          isNull(links.deletedAt),
          sql`(${links.expiresAt} IS NULL OR ${links.expiresAt} > NOW())`,
        ),
      )
      .limit(1);

    return row ? { linkId: row.id.toString(), longUrl: row.longUrl } : null;
  }
}
