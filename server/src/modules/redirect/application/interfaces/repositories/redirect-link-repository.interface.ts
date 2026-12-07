/**
 * Abstract persistence contract for resolving links by short code.
 * Owned by the redirect module — no cross-module imports.
 */
export abstract class IRedirectLinkRepository {
  /**
   * Finds the long URL for an active, non-expired, non-deleted link.
   * @param shortCode - The Base62-encoded short code
   * @returns The long URL and link ID, or `null` if not resolvable
   */
  abstract findActiveByShortCode(
    shortCode: string,
  ): Promise<{ linkId: string; longUrl: string } | null>;
}
