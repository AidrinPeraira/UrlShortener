import { Injectable, NotFoundException } from '@nestjs/common';
import { LinkStatus } from '@url-shortener/shared';
import { ILinkRepository } from '../interfaces/repositories/link-repository.interface.js';
import { IActivateLinkUseCase } from '../interfaces/use-cases/activate-link.usecase.interface.js';
import type { UpdateLinkStatusInput, UpdateLinkStatusOutput } from '../dtos/update-link-status.dto.js';

/**
 * Activates a deactivated link so it resumes resolving.
 */
@Injectable()
export class ActivateLinkUseCase extends IActivateLinkUseCase {
  constructor(private readonly linkRepository: ILinkRepository) {
    super();
  }

  /** @inheritdoc */
  async execute(input: UpdateLinkStatusInput): Promise<UpdateLinkStatusOutput> {
    const link = await this.linkRepository.findById(input.id, input.userId);
    if (!link) {
      throw new NotFoundException('Link not found');
    }

    link.activate();
    await this.linkRepository.update(link);

    return { id: link.getId()!, status: LinkStatus.ACTIVE };
  }
}
