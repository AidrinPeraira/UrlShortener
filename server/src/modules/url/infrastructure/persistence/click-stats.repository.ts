import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { count, eq } from 'drizzle-orm';

import type { Database } from '../../../../db/database.js';
import { clickEvents } from '../../../../db/schema.js';
import { IClickStatsRepository } from '../../application/interfaces/repositories/click-stats-repository.interface.js';

/**
 * Drizzle-backed implementation of {@link IClickStatsRepository}.
 */
@Injectable()
export class ClickStatsRepository extends IClickStatsRepository {
  constructor(@InjectDrizzle() private readonly db: Database) {
    super();
  }

  /**
   * @param linkId - The link's database ID (bigint as string)
   * @returns The total click count
   */
  async getTotalClicks(linkId: string): Promise<number> {
    const [result] = await this.db
      .select({ total: count() })
      .from(clickEvents)
      .where(eq(clickEvents.linkId, BigInt(linkId)));

    return result.total;
  }
}
