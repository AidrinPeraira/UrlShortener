import type { GetLinksInput, GetLinksOutput } from '../../dtos/get-links.dto.js';

/**
 * Lists all shortened URLs for the authenticated user with pagination and filters.
 */
export abstract class IGetLinksUseCase {
  /**
   * @param input - User ID, pagination and filter options
   * @returns Paginated list of links with metadata
   */
  abstract execute(input: GetLinksInput): Promise<GetLinksOutput>;
}
