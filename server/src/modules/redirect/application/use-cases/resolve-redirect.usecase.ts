import { Injectable, NotFoundException } from '@nestjs/common';

import { IRedirectLinkRepository } from '../interfaces/repositories/redirect-link-repository.interface.js';
import { IClickEventPublisher } from '../interfaces/ports/click-event-publisher.interface.js';
import { IResolveRedirectUseCase } from '../interfaces/use-cases/resolve-redirect.usecase.interface.js';
import type {
  ResolveRedirectInput,
  ResolveRedirectOutput,
} from '../dtos/resolve-redirect.dto.js';

/**
 * Looks up a short code, publishes a click event, and returns the long URL.
 */
@Injectable()
export class ResolveRedirectUseCase extends IResolveRedirectUseCase {
  constructor(
    private readonly linkRepository: IRedirectLinkRepository,
    private readonly clickEventPublisher: IClickEventPublisher,
  ) {
    super();
  }

  /** @inheritdoc */
  async execute(input: ResolveRedirectInput): Promise<ResolveRedirectOutput> {
    const link = await this.linkRepository.findActiveByShortCode(
      input.shortCode,
    );

    if (!link) {
      throw new NotFoundException('Short URL not found or no longer active');
    }

    await this.clickEventPublisher.publish({
      linkId: link.linkId,
      clickedAt: new Date().toISOString(),
      referrer: input.referrer,
      userAgent: input.userAgent,
      ipAddress: input.ipAddress,
    });

    return { longUrl: link.longUrl };
  }
}
