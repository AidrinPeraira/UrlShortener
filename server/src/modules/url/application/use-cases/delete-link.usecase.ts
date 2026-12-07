import { Injectable, NotFoundException } from '@nestjs/common';
import { ILinkRepository } from '../interfaces/repositories/link-repository.interface.js';
import { IDeleteLinkUseCase } from '../interfaces/use-cases/delete-link.usecase.interface.js';
import type { DeleteLinkInput } from '../dtos/delete-link.dto.js';

/**
 * Soft-deletes a link. The record is preserved for analytics but the short code stops resolving.
 */
@Injectable()
export class DeleteLinkUseCase extends IDeleteLinkUseCase {
  constructor(private readonly linkRepository: ILinkRepository) {
    super();
  }

  /** @inheritdoc */
  async execute(input: DeleteLinkInput): Promise<void> {
    const link = await this.linkRepository.findById(input.id, input.userId);
    if (!link) {
      throw new NotFoundException('Link not found');
    }

    link.softDelete();
    await this.linkRepository.update(link);
  }
}
