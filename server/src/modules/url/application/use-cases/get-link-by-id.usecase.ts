import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ILinkRepository } from '../interfaces/repositories/link-repository.interface.js';
import { IGetLinkByIdUseCase } from '../interfaces/use-cases/get-link-by-id.usecase.interface.js';
import type { GetLinkByIdInput, LinkDetailOutput } from '../dtos/get-link-by-id.dto.js';

/**
 * Retrieves a single link's details by ID, scoped to the authenticated user.
 */
@Injectable()
export class GetLinkByIdUseCase extends IGetLinkByIdUseCase {
  constructor(
    private readonly linkRepository: ILinkRepository,
    private readonly config: ConfigService,
  ) {
    super();
  }

  /** @inheritdoc */
  async execute(input: GetLinkByIdInput): Promise<LinkDetailOutput> {
    const link = await this.linkRepository.findById(input.id, input.userId);
    if (!link) {
      throw new NotFoundException('Link not found');
    }

    const baseUrl = this.config.getOrThrow<string>('BASE_URL');

    return {
      id: link.getId()!,
      longUrl: link.getLongUrl(),
      shortCode: link.getShortCode()!,
      shortUrl: `${baseUrl}/${link.getShortCode()}`,
      status: link.getStatus(),
      createdAt: link.getCreatedAt().toISOString(),
      expiresAt: link.getExpiresAt()?.toISOString() ?? null,
    };
  }
}
