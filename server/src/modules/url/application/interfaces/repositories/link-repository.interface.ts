import { LinkStatus } from '@url-shortener/shared';
import { LinkEntity } from '../../../domain/entities/link.entity.js';

/**
 * Abstract persistence contract for links.
 * Implemented in the infrastructure layer — domain code depends only on this interface.
 */
export abstract class ILinkRepository {
  /**
   * Inserts a new link, assigns an auto-increment ID, Base62-encodes it to a short code, and returns both.
   * @param link - The LinkEntity to persist (id and shortCode are null)
   * @returns The generated database ID and short code
   */
  abstract save(link: LinkEntity): Promise<{ id: string; shortCode: string }>;

  /**
   * Finds a non-deleted link by its ID, scoped to a specific user.
   * @param id - The link's database ID (bigint as string)
   * @param userId - The owner's user ID
   * @returns The matching LinkEntity, or `null` if not found or deleted
   */
  abstract findById(id: string, userId: string): Promise<LinkEntity | null>;

  /**
   * Lists non-deleted links for a user with pagination, optional status filter, and search.
   * @param userId - The owner's user ID
   * @param opts - Pagination and filter options
   * @returns Paginated link entities and total count
   */
  abstract findByUserId(
    userId: string,
    opts: { page: number; limit: number; status?: LinkStatus; search?: string },
  ): Promise<{ data: LinkEntity[]; total: number }>;

  /**
   * Updates a link's mutable fields (status, deletedAt).
   * @param link - The LinkEntity with updated state
   */
  abstract update(link: LinkEntity): Promise<void>;
}
