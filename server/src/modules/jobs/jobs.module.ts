import { Module } from '@nestjs/common';

import { IExpiredLinkRepository } from './application/interfaces/repositories/expired-link-repository.interface.js';
import { IClickEventRepository } from './application/interfaces/repositories/click-event-repository.interface.js';

import { ExpiredLinkRepository } from './infrastructure/persistence/expired-link.repository.js';
import { ClickEventRepository } from './infrastructure/persistence/click-event.repository.js';

import { ExpireLinksService } from './application/services/expire-links.service.js';
import { ClickEventProcessor } from './application/processors/click-event.processor.js';

/**
 * Jobs module — scheduled tasks and queue consumers.
 * - Midnight cron to deactivate expired links.
 * - BullMQ processor to persist click events.
 */
@Module({
  providers: [
    { provide: IExpiredLinkRepository, useClass: ExpiredLinkRepository },
    { provide: IClickEventRepository, useClass: ClickEventRepository },

    ExpireLinksService,
    ClickEventProcessor,
  ],
})
export class JobsModule {}
