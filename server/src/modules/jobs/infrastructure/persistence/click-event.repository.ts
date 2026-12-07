import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';

import type { Database } from '../../../../db/database.js';
import { clickEvents } from '../../../../db/schema.js';
import { IClickEventRepository } from '../../application/interfaces/repositories/click-event-repository.interface.js';
import type { ClickEventPayload } from '../../../redirect/application/dtos/click-event.dto.js';

/**
 * Drizzle-backed implementation of {@link IClickEventRepository}.
 */
@Injectable()
export class ClickEventRepository extends IClickEventRepository {
  constructor(@InjectDrizzle() private readonly db: Database) {
    super();
  }

  /**
   * Batch-inserts click events into the click_events table.
   * @param events - The click event payloads to persist
   */
  async insertBatch(events: ClickEventPayload[]): Promise<void> {
    if (events.length === 0) return;

    await this.db.insert(clickEvents).values(
      events.map((e) => ({
        linkId: BigInt(e.linkId),
        clickedAt: new Date(e.clickedAt),
        referrer: e.referrer,
        userAgent: e.userAgent,
        ipAddress: e.ipAddress,
      })),
    );
  }
}
