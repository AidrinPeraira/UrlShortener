import { Injectable } from '@nestjs/common';
import { ITokenService } from '../interfaces/ports/token-service.interface.js';
import { ILogoutUseCase } from '../interfaces/use-cases/logout.usecase.interface.js';
import type { LogoutInput } from '../dtos/logout.dto.js';

/**
 * Revokes the user's refresh token on logout.
 */
@Injectable()
export class LogoutUseCase extends ILogoutUseCase {
  constructor(private readonly tokenService: ITokenService) {
    super();
  }

  /** @inheritdoc */
  async execute(input: LogoutInput): Promise<void> {
    await this.tokenService.revoke(input.refreshToken);
  }
}
