import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';

import { IRedirectLinkRepository } from './application/interfaces/repositories/redirect-link-repository.interface.js';
import { IClickEventPublisher } from './application/interfaces/ports/click-event-publisher.interface.js';
import { IResolveRedirectUseCase } from './application/interfaces/use-cases/resolve-redirect.usecase.interface.js';

import { RedirectLinkRepository } from './infrastructure/persistence/redirect-link.repository.js';
import { ClickEventBullPublisher } from './infrastructure/adapters/click-event-bull.publisher.js';
import { ResolveRedirectUseCase } from './application/use-cases/resolve-redirect.usecase.js';

import { RedirectController } from './presentation/redirect.controller.js';
import { CLICK_EVENTS_QUEUE } from './redirect.constants.js';

/**
 * Redirect feature module — resolves short codes and enqueues click events.
 */
@Module({
  imports: [BullModule.registerQueue({ name: CLICK_EVENTS_QUEUE })],
  controllers: [RedirectController],
  providers: [
    { provide: IRedirectLinkRepository, useClass: RedirectLinkRepository },
    { provide: IClickEventPublisher, useClass: ClickEventBullPublisher },
    { provide: IResolveRedirectUseCase, useClass: ResolveRedirectUseCase },
  ],
})
export class RedirectModule {}
