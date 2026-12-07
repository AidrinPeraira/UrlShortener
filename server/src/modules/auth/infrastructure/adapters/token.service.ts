import { Injectable } from '@nestjs/common';
import { TokenService } from '@nestjs/authentication';

import {
  ITokenService,
  type TokenPair,
} from '../../application/interfaces/ports/token-service.interface.js';

/**
 * {@link ITokenService} adapter backed by {@link TokenService} from `@nestjs/authentication`.
 */
@Injectable()
export class TokenServiceAdapter extends ITokenService {
  constructor(private readonly tokens: TokenService) {
    super();
  }

  /** @param userId - The user's ID to encode as the JWT `sub` claim */
  async issue(userId: string): Promise<TokenPair> {
    return this.tokens.issue(userId, { method: 'password' });
  }

  /** @param refreshToken - The current refresh token to rotate */
  async refresh(refreshToken: string): Promise<TokenPair> {
    return this.tokens.refresh(refreshToken);
  }

  /** @param refreshToken - The refresh token to revoke */
  async revoke(refreshToken: string): Promise<void> {
    await this.tokens.revoke(refreshToken);
  }
}
