import type { UpdateLinkStatusInput, UpdateLinkStatusOutput } from '../../dtos/update-link-status.dto.js';

/**
 * Activates a deactivated link.
 */
export abstract class IActivateLinkUseCase {
  /**
   * @param input - Link ID and user ID
   * @returns The updated link ID and status
   * @throws NotFoundException if the link does not exist or belongs to another user
   */
  abstract execute(input: UpdateLinkStatusInput): Promise<UpdateLinkStatusOutput>;
}
