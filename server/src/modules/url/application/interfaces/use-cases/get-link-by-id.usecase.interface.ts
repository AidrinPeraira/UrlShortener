import type { GetLinkByIdInput, LinkDetailOutput } from '../../dtos/get-link-by-id.dto.js';

/**
 * Retrieves details of a single shortened URL owned by the authenticated user.
 */
export abstract class IGetLinkByIdUseCase {
  /**
   * @param input - Link ID and user ID
   * @returns The link's details
   * @throws NotFoundException if the link does not exist or belongs to another user
   */
  abstract execute(input: GetLinkByIdInput): Promise<LinkDetailOutput>;
}
