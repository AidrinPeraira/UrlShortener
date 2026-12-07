/**
 * Abstract persistence contract for deactivating expired links.
 * Owned by the jobs module — no cross-module imports.
 */
export abstract class IExpiredLinkRepository {
  /**
   * Sets all active, non-deleted links past their expiry to inactive.
   * @returns The number of links deactivated
   */
  abstract deactivateExpired(): Promise<number>;
}
