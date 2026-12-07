export interface ClicksOverTimeEntry {
  date: string;
  clicks: number;
}

export interface ReferrerEntry {
  referrer: string;
  count: number;
}

export interface ClickStatsQuery {
  linkId: string;
  from?: Date;
  to?: Date;
  granularity?: 'day' | 'hour';
}

/**
 * Abstract persistence contract for reading click statistics.
 * Owned by the URL module — queries click_events without depending on the jobs module.
 */
export abstract class IClickStatsRepository {
  /**
   * @param linkId - The link's database ID (bigint as string)
   * @returns The total click count
   */
  abstract getTotalClicks(linkId: string): Promise<number>;

  /**
   * @param linkIds - Multiple link IDs (bigint as string)
   * @returns A map of linkId → total click count
   */
  abstract getTotalClicksBatch(linkIds: string[]): Promise<Map<string, number>>;

  /**
   * @param query - Link ID, optional date range and granularity
   * @returns Time-series click counts
   */
  abstract getClicksOverTime(query: ClickStatsQuery): Promise<ClicksOverTimeEntry[]>;

  /**
   * @param query - Link ID and optional date range
   * @returns Referrer breakdown
   */
  abstract getReferrers(query: ClickStatsQuery): Promise<ReferrerEntry[]>;

  /**
   * @param query - Link ID and optional date range
   * @returns Raw user agent strings with counts (parsed in the use case)
   */
  abstract getUserAgentCounts(query: ClickStatsQuery): Promise<{ userAgent: string; count: number }[]>;

  /**
   * @param query - Link ID and optional date range
   * @returns Raw IP addresses with counts (resolved in the use case)
   */
  abstract getIpAddressCounts(query: ClickStatsQuery): Promise<{ ipAddress: string; count: number }[]>;
}
