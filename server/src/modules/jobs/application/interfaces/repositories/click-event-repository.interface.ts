import type { ClickEventPayload } from '../../../../redirect/application/dtos/click-event.dto.js';

/**
 * Abstract persistence contract for recording click events.
 * Owned by the jobs module — no cross-module imports.
 */
export abstract class IClickEventRepository {
  /**
   * Batch-inserts click events into the database.
   * @param events - The click event payloads to persist
   */
  abstract insertBatch(events: ClickEventPayload[]): Promise<void>;
}
