import { Injectable, NotFoundException } from '@nestjs/common';
import { LinkStatus } from '@url-shortener/shared';
import { ILinkRepository } from '../interfaces/repositories/link-repository.interface.js';
import { IDeactivateLinkUseCase } from '../interfaces/use-cases/deactivate-link.usecase.interface.js';
import type { UpdateLinkStatusInput, UpdateLinkStatusOutput } from '../dtos/update-link-status.dto.js';

/**
 * Deactivates a link so it stops resolving.
 */
@Injectable()
export class DeactivateLinkUseCase extends IDeactivateLinkUseCase {
  constructor(private readonly linkRepository: ILinkRepository) {
    super();
  }

  /** @inheritdoc */
  async execute(input: UpdateLinkStatusInput): Promise<UpdateLinkStatusOutput> {
    const link = await this.linkRepository.findById(input.id, input.userId);
    if (!link) {
      throw new NotFoundException('Link not found');
    }

    link.deactivate();
    await this.linkRepository.update(link);

    return { id: link.getId()!, status: LinkStatus.INACTIVE };
  }
}
