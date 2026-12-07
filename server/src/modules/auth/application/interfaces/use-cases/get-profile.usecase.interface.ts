import type { ProfileOutput } from '../../dtos/profile.dto.js';

/**
 * Contract for retrieving the authenticated user's profile.
 */
export abstract class IGetProfileUseCase {
  /**
   * @param userId - The authenticated user's ID
   * @returns The user's profile data
   */
  abstract execute(userId: string): Promise<ProfileOutput>;
}
