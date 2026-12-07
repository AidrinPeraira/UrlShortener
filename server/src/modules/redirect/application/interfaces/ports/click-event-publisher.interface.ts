import type { ClickEventPayload } from '../../dtos/click-event.dto.js';

/**
 * Abstract port for publishing click events to a background queue.
 */
export abstract class IClickEventPublisher {
  /**
   * Enqueues a click event for async stats recording.
   * @param payload - The click event data
   */
  abstract publish(payload: ClickEventPayload): Promise<void>;
}
