import { Module } from '@nestjs/common';

import { ILinkRepository } from './application/interfaces/repositories/link-repository.interface.js';
import { IClickStatsRepository } from './application/interfaces/repositories/click-stats-repository.interface.js';
import { ICreateLinkUseCase } from './application/interfaces/use-cases/create-link.usecase.interface.js';
import { IGetLinksUseCase } from './application/interfaces/use-cases/get-links.usecase.interface.js';
import { IGetLinkByIdUseCase } from './application/interfaces/use-cases/get-link-by-id.usecase.interface.js';
import { IActivateLinkUseCase } from './application/interfaces/use-cases/activate-link.usecase.interface.js';
import { IDeactivateLinkUseCase } from './application/interfaces/use-cases/deactivate-link.usecase.interface.js';
import { IDeleteLinkUseCase } from './application/interfaces/use-cases/delete-link.usecase.interface.js';

import { LinkRepository } from './infrastructure/persistence/link.repository.js';
import { ClickStatsRepository } from './infrastructure/persistence/click-stats.repository.js';
import { CreateLinkUseCase } from './application/use-cases/create-link.usecase.js';
import { GetLinksUseCase } from './application/use-cases/get-links.usecase.js';
import { GetLinkByIdUseCase } from './application/use-cases/get-link-by-id.usecase.js';
import { ActivateLinkUseCase } from './application/use-cases/activate-link.usecase.js';
import { DeactivateLinkUseCase } from './application/use-cases/deactivate-link.usecase.js';
import { DeleteLinkUseCase } from './application/use-cases/delete-link.usecase.js';

import { UrlController } from './presentation/url.controller.js';

/**
 * URL shortening feature module — wires use cases, repository, and controller.
 */
@Module({
  controllers: [UrlController],
  providers: [
    { provide: ILinkRepository, useClass: LinkRepository },
    { provide: IClickStatsRepository, useClass: ClickStatsRepository },

    { provide: ICreateLinkUseCase, useClass: CreateLinkUseCase },
    { provide: IGetLinksUseCase, useClass: GetLinksUseCase },
    { provide: IGetLinkByIdUseCase, useClass: GetLinkByIdUseCase },
    { provide: IActivateLinkUseCase, useClass: ActivateLinkUseCase },
    { provide: IDeactivateLinkUseCase, useClass: DeactivateLinkUseCase },
    { provide: IDeleteLinkUseCase, useClass: DeleteLinkUseCase },
  ],
  exports: [
    ICreateLinkUseCase,
    IGetLinksUseCase,
    IGetLinkByIdUseCase,
    IActivateLinkUseCase,
    IDeactivateLinkUseCase,
    IDeleteLinkUseCase,
  ],
})
export class UrlModule {}
