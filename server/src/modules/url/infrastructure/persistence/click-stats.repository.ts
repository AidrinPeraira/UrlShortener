import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, count, eq, gte, inArray, lte, sql } from 'drizzle-orm';

import type { Database } from '../../../../db/database.js';
import { clickEvents } from '../../../../db/schema.js';
import {
  IClickStatsRepository,
  type ClickStatsQuery,
  type ClicksOverTimeEntry,
  type ReferrerEntry,
} from '../../application/interfaces/repositories/click-stats-repository.interface.js';

/**
 * Drizzle-backed implementation of {@link IClickStatsRepository}.
 */
@Injectable()
export class ClickStatsRepository extends IClickStatsRepository {
  constructor(@InjectDrizzle() private readonly db: Database) {
    super();
  }

  /** @inheritdoc */
  async getTotalClicks(linkId: string): Promise<number> {
    const [result] = await this.db
      .select({ total: count() })
      .from(clickEvents)
      .where(eq(clickEvents.linkId, BigInt(linkId)));

    return result.total;
  }

  /** @inheritdoc */
  async getTotalClicksBatch(linkIds: string[]): Promise<Map<string, number>> {
    if (linkIds.length === 0) return new Map();

    const rows = await this.db
      .select({
        linkId: clickEvents.linkId,
        total: count(),
      })
      .from(clickEvents)
      .where(inArray(clickEvents.linkId, linkIds.map(BigInt)))
      .groupBy(clickEvents.linkId);

    const map = new Map<string, number>();
    for (const row of rows) {
      map.set(row.linkId.toString(), row.total);
    }
    return map;
  }

  /** @inheritdoc */
  async getClicksOverTime(query: ClickStatsQuery): Promise<ClicksOverTimeEntry[]> {
    const allowed = new Set(['hour', 'day', 'week', 'month']);
    const granularity = allowed.has(query.granularity ?? '') ? query.granularity! : 'day';
    const gran = sql.raw(`'${granularity}'`);
    const conditions = this.buildConditions(query);

    const rows = await this.db
      .select({
        date: sql<string>`date_trunc(${gran}, ${clickEvents.clickedAt})::text`,
        clicks: count(),
      })
      .from(clickEvents)
      .where(and(...conditions))
      .groupBy(sql`date_trunc(${gran}, ${clickEvents.clickedAt})`)
      .orderBy(sql`date_trunc(${gran}, ${clickEvents.clickedAt})`);

    return rows.map((r) => ({ date: r.date, clicks: r.clicks }));
  }

  /** @inheritdoc */
  async getReferrers(query: ClickStatsQuery): Promise<ReferrerEntry[]> {
    const conditions = [
      ...this.buildConditions(query),
      sql`${clickEvents.referrer} IS NOT NULL`,
    ];

    const rows = await this.db
      .select({
        referrer: clickEvents.referrer,
        count: count(),
      })
      .from(clickEvents)
      .where(and(...conditions))
      .groupBy(clickEvents.referrer)
      .orderBy(sql`count(*) DESC`)
      .limit(20);

    return rows.map((r) => ({ referrer: r.referrer!, count: r.count }));
  }

  /** @inheritdoc */
  async getUserAgentCounts(query: ClickStatsQuery): Promise<{ userAgent: string; count: number }[]> {
    const conditions = [
      ...this.buildConditions(query),
      sql`${clickEvents.userAgent} IS NOT NULL`,
    ];

    const rows = await this.db
      .select({
        userAgent: clickEvents.userAgent,
        count: count(),
      })
      .from(clickEvents)
      .where(and(...conditions))
      .groupBy(clickEvents.userAgent)
      .orderBy(sql`count(*) DESC`);

    return rows.map((r) => ({ userAgent: r.userAgent!, count: r.count }));
  }

  /** @inheritdoc */
  async getIpAddressCounts(query: ClickStatsQuery): Promise<{ ipAddress: string; count: number }[]> {
    const conditions = [
      ...this.buildConditions(query),
      sql`${clickEvents.ipAddress} IS NOT NULL`,
    ];

    const rows = await this.db
      .select({
        ipAddress: sql<string>`${clickEvents.ipAddress}::text`,
        count: count(),
      })
      .from(clickEvents)
      .where(and(...conditions))
      .groupBy(clickEvents.ipAddress)
      .orderBy(sql`count(*) DESC`);

    return rows.map((r) => ({ ipAddress: r.ipAddress, count: r.count }));
  }

  private buildConditions(query: ClickStatsQuery) {
    const conditions = [eq(clickEvents.linkId, BigInt(query.linkId))];
    if (query.from) conditions.push(gte(clickEvents.clickedAt, query.from));
    if (query.to) conditions.push(lte(clickEvents.clickedAt, query.to));
    return conditions;
  }
}
