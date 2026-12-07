import type { UpdateLinkStatusInput, UpdateLinkStatusOutput } from '../../dtos/update-link-status.dto.js';

/**
 * Deactivates an active link so it stops resolving.
 */
export abstract class IDeactivateLinkUseCase {
  /**
   * @param input - Link ID and user ID
   * @returns The updated link ID and status
   * @throws NotFoundException if the link does not exist or belongs to another user
   */
  abstract execute(input: UpdateLinkStatusInput): Promise<UpdateLinkStatusOutput>;
}
