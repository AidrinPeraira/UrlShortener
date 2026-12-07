import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import type { Job } from 'bullmq';

import type { ClickEventPayload } from '../../../redirect/application/dtos/click-event.dto.js';
import { IClickEventRepository } from '../interfaces/repositories/click-event-repository.interface.js';
import { CLICK_EVENTS_QUEUE } from '../../../redirect/redirect.constants.js';

/**
 * BullMQ consumer that persists click events from the queue.
 */
@Processor(CLICK_EVENTS_QUEUE)
export class ClickEventProcessor extends WorkerHost {
  private readonly logger = new Logger(ClickEventProcessor.name);

  constructor(private readonly clickEventRepository: IClickEventRepository) {
    super();
  }

  /** @param job - A single click event job from the queue */
  async process(job: Job<ClickEventPayload>): Promise<void> {
    await this.clickEventRepository.insertBatch([job.data]);
    this.logger.debug(`Recorded click event for link ${job.data.linkId}`);
  }
}
