import type { ChangePasswordInput } from '../../dtos/change-password.dto.js';

/**
 * Abstract contract for the change-password use case.
 */
export abstract class IChangePasswordUseCase {
  /**
   * Verifies the current password and updates to a new one.
   * @param input - The user's ID, current password, and new password
   */
  abstract execute(input: ChangePasswordInput): Promise<void>;
}
