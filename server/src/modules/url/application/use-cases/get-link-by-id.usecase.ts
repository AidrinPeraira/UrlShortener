import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UAParser } from 'ua-parser-js';
import geoip from 'geoip-lite';

import { ILinkRepository } from '../interfaces/repositories/link-repository.interface.js';
import { IClickStatsRepository } from '../interfaces/repositories/click-stats-repository.interface.js';
import type { ClickStatsQuery } from '../interfaces/repositories/click-stats-repository.interface.js';
import { IGetLinkByIdUseCase } from '../interfaces/use-cases/get-link-by-id.usecase.interface.js';
import type { GetLinkByIdInput, LinkDetailOutput } from '../dtos/get-link-by-id.dto.js';

/**
 * Retrieves a single link's details and analytics, scoped to the authenticated user.
 */
@Injectable()
export class GetLinkByIdUseCase extends IGetLinkByIdUseCase {
  constructor(
    private readonly linkRepository: ILinkRepository,
    private readonly clickStatsRepository: IClickStatsRepository,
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

    const linkId = link.getId()!;
    const statsQuery: ClickStatsQuery = {
      linkId,
      from: input.from ? new Date(input.from) : undefined,
      to: input.to ? new Date(input.to) : undefined,
      granularity: input.granularity,
    };

    const [baseUrl, totalClicks, clicksOverTime, referrers, userAgentCounts, ipCounts] =
      await Promise.all([
        this.config.getOrThrow<string>('BASE_URL'),
        this.clickStatsRepository.getTotalClicks(linkId),
        this.clickStatsRepository.getClicksOverTime(statsQuery),
        this.clickStatsRepository.getReferrers(statsQuery),
        this.clickStatsRepository.getUserAgentCounts(statsQuery),
        this.clickStatsRepository.getIpAddressCounts(statsQuery),
      ]);

    const browsers = GetLinkByIdUseCase.aggregateBrowsers(userAgentCounts);
    const countries = GetLinkByIdUseCase.aggregateCountries(ipCounts);

    return {
      id: linkId,
      longUrl: link.getLongUrl(),
      shortCode: link.getShortCode()!,
      shortUrl: `${baseUrl}/${link.getShortCode()}`,
      status: link.getStatus(),
      createdAt: link.getCreatedAt().toISOString(),
      expiresAt: link.getExpiresAt()?.toISOString() ?? null,
      totalClicks,
      clicksOverTime,
      referrers,
      browsers,
      countries,
    };
  }

  /** Parses user agent strings into browser names and aggregates counts. */
  private static aggregateBrowsers(
    rows: { userAgent: string; count: number }[],
  ): { browser: string; count: number }[] {
    const map = new Map<string, number>();
    for (const row of rows) {
      const parsed = new UAParser(row.userAgent).getBrowser();
      const name = parsed.name ?? 'Unknown';
      map.set(name, (map.get(name) ?? 0) + row.count);
    }
    return Array.from(map, ([browser, count]) => ({ browser, count }))
      .sort((a, b) => b.count - a.count);
  }

  /** Resolves IP addresses to country codes via geoip-lite and aggregates counts. */
  private static aggregateCountries(
    rows: { ipAddress: string; count: number }[],
  ): { country: string; count: number }[] {
    const map = new Map<string, number>();
    for (const row of rows) {
      const geo = geoip.lookup(row.ipAddress);
      const country = geo?.country ?? 'Unknown';
      map.set(country, (map.get(country) ?? 0) + row.count);
    }
    return Array.from(map, ([country, count]) => ({ country, count }))
      .sort((a, b) => b.count - a.count);
  }
}
