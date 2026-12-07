/**
 * Abstract persistence contract for reading click statistics.
 * Owned by the URL module — queries click_events without depending on the jobs module.
 */
export abstract class IClickStatsRepository {
  /**
   * Returns the total number of click events for a given link.
   * @param linkId - The link's database ID (bigint as string)
   * @returns The total click count
   */
  abstract getTotalClicks(linkId: string): Promise<number>;
}
