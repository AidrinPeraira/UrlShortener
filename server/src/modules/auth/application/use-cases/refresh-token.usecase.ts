import { Injectable } from '@nestjs/common';
import { ITokenService, type TokenPair } from '../interfaces/ports/token-service.interface.js';
import { IRefreshTokenUseCase } from '../interfaces/use-cases/refresh-token.usecase.interface.js';
import type { RefreshTokenInput } from '../dtos/refresh-token.dto.js';

/**
 * Exchanges a valid refresh token for a new access/refresh pair (rotation).
 */
@Injectable()
export class RefreshTokenUseCase extends IRefreshTokenUseCase {
  constructor(private readonly tokenService: ITokenService) {
    super();
  }

  /** @inheritdoc */
  async execute(input: RefreshTokenInput): Promise<TokenPair> {
    return this.tokenService.refresh(input.refreshToken);
  }
}
