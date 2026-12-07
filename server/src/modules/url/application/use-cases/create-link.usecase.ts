import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Url } from '../../domain/value-objects/url.vo.js';
import { LinkEntity } from '../../domain/entities/link.entity.js';
import { ILinkRepository } from '../interfaces/repositories/link-repository.interface.js';
import { ICreateLinkUseCase } from '../interfaces/use-cases/create-link.usecase.interface.js';
import type { CreateLinkInput, CreateLinkOutput } from '../dtos/create-link.dto.js';

/**
 * Validates the URL, persists a new link, and returns the generated short code.
 */
@Injectable()
export class CreateLinkUseCase extends ICreateLinkUseCase {
  constructor(
    private readonly linkRepository: ILinkRepository,
    private readonly config: ConfigService,
  ) {
    super();
  }

  /** @inheritdoc */
  async execute(input: CreateLinkInput): Promise<CreateLinkOutput> {
    const url = Url.create(input.longUrl);

    const link = LinkEntity.create({
      userId: input.userId,
      longUrl: url.getValue(),
      expiresAt: input.expiresAt ? new Date(input.expiresAt) : undefined,
    });

    const { id, shortCode } = await this.linkRepository.save(link);
    const baseUrl = this.config.getOrThrow<string>('BASE_URL');

    return {
      id,
      longUrl: link.getLongUrl(),
      shortCode,
      shortUrl: `${baseUrl}/${shortCode}`,
      status: link.getStatus(),
      createdAt: link.getCreatedAt().toISOString(),
      expiresAt: link.getExpiresAt()?.toISOString() ?? null,
    };
  }
}
