import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, isNull, sql } from 'drizzle-orm';
import { LinkStatus } from '@url-shortener/shared';

import type { Database } from '../../../../db/database.js';
import { links } from '../../../../db/schema.js';
import { IExpiredLinkRepository } from '../../application/interfaces/repositories/expired-link-repository.interface.js';

/**
 * Drizzle-backed implementation of {@link IExpiredLinkRepository}.
 */
@Injectable()
export class ExpiredLinkRepository extends IExpiredLinkRepository {
  constructor(@InjectDrizzle() private readonly db: Database) {
    super();
  }

  /**
   * Sets all active, non-deleted links past their expiry to inactive.
   * @returns The number of links deactivated
   */
  async deactivateExpired(): Promise<number> {
    const result = await this.db
      .update(links)
      .set({ status: LinkStatus.INACTIVE })
      .where(
        and(
          eq(links.status, LinkStatus.ACTIVE),
          isNull(links.deletedAt),
          sql`${links.expiresAt} IS NOT NULL AND ${links.expiresAt} < NOW()`,
        ),
      )
      .returning({ id: links.id });

    return result.length;
  }
}
