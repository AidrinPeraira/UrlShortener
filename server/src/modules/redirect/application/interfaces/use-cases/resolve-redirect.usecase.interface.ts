import type {
  ResolveRedirectInput,
  ResolveRedirectOutput,
} from '../../dtos/resolve-redirect.dto.js';

/**
 * Resolves a short code to its long URL and enqueues a click event.
 */
export abstract class IResolveRedirectUseCase {
  /**
   * @param input - Short code and request metadata (referrer, user agent, IP)
   * @returns The long URL to redirect to
   */
  abstract execute(input: ResolveRedirectInput): Promise<ResolveRedirectOutput>;
}
