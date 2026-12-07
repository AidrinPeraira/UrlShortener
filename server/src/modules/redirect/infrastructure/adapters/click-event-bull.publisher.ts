import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

import { IClickEventPublisher } from '../../application/interfaces/ports/click-event-publisher.interface.js';
import type { ClickEventPayload } from '../../application/dtos/click-event.dto.js';
import { CLICK_EVENTS_QUEUE } from '../../redirect.constants.js';

/**
 * BullMQ producer that enqueues click events for async stats recording.
 */
@Injectable()
export class ClickEventBullPublisher extends IClickEventPublisher {
  constructor(
    @InjectQueue(CLICK_EVENTS_QUEUE) private readonly queue: Queue,
  ) {
    super();
  }

  /**
   * Adds a click event job to the queue.
   * @param payload - The click event data
   */
  async publish(payload: ClickEventPayload): Promise<void> {
    await this.queue.add('record-click', payload, {
      removeOnComplete: true,
      removeOnFail: 1000,
    });
  }
}
