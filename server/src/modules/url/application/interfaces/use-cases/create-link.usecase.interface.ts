import type { CreateLinkInput, CreateLinkOutput } from '../../dtos/create-link.dto.js';

/**
 * Shortens a new URL and returns the generated short code.
 */
export abstract class ICreateLinkUseCase {
  /**
   * @param input - Long URL, optional expiry, and the authenticated user's ID
   * @returns The created link with its short code and short URL
   */
  abstract execute(input: CreateLinkInput): Promise<CreateLinkOutput>;
}
