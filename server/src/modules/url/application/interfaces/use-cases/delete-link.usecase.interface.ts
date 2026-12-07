import type { DeleteLinkInput } from '../../dtos/delete-link.dto.js';

/**
 * Soft-deletes a link so the short code stops resolving but analytics history is preserved.
 */
export abstract class IDeleteLinkUseCase {
  /**
   * @param input - Link ID and user ID
   * @throws NotFoundException if the link does not exist or belongs to another user
   */
  abstract execute(input: DeleteLinkInput): Promise<void>;
}
