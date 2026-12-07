import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ILinkRepository } from '../interfaces/repositories/link-repository.interface.js';
import { IClickStatsRepository } from '../interfaces/repositories/click-stats-repository.interface.js';
import { IGetLinksUseCase } from '../interfaces/use-cases/get-links.usecase.interface.js';
import type { GetLinksInput, GetLinksOutput } from '../dtos/get-links.dto.js';
import type { LinkEntity } from '../../domain/entities/link.entity.js';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

/**
 * Lists all shortened URLs for a user with pagination, status filtering, and search.
 */
@Injectable()
export class GetLinksUseCase extends IGetLinksUseCase {
  constructor(
    private readonly linkRepository: ILinkRepository,
    private readonly clickStatsRepository: IClickStatsRepository,
    private readonly config: ConfigService,
  ) {
    super();
  }

  /** @inheritdoc */
  async execute(input: GetLinksInput): Promise<GetLinksOutput> {
    const page = input.page ?? DEFAULT_PAGE;
    const limit = input.limit ?? DEFAULT_LIMIT;

    const { data, total } = await this.linkRepository.findByUserId(input.userId, {
      page,
      limit,
      status: input.status,
      search: input.search,
    });

    const baseUrl = this.config.getOrThrow<string>('BASE_URL');
    const linkIds = data.map((link: LinkEntity) => link.getId()!);
    const clickCounts = await this.clickStatsRepository.getTotalClicksBatch(linkIds);

    return {
      data: data.map((link: LinkEntity) => ({
        id: link.getId()!,
        longUrl: link.getLongUrl(),
        shortCode: link.getShortCode()!,
        shortUrl: `${baseUrl}/${link.getShortCode()}`,
        status: link.getStatus(),
        createdAt: link.getCreatedAt().toISOString(),
        expiresAt: link.getExpiresAt()?.toISOString() ?? null,
        totalClicks: clickCounts.get(link.getId()!) ?? 0,
      })),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
