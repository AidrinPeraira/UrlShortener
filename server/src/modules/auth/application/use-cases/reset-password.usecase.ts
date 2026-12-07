import { Injectable, BadRequestException } from '@nestjs/common';
import { TokenType } from '@url-shortener/shared';
import { Password } from '../../domain/value-objects/password.vo.js';
import { IUserRepository } from '../interfaces/repositories/user-repository.interface.js';
import { IHasherService } from '../interfaces/ports/hasher.interface.js';
import { IVerificationTokenRepository } from '../interfaces/ports/verification-token-repository.interface.js';
import { IResetPasswordUseCase } from '../interfaces/use-cases/reset-password.usecase.interface.js';
import type { ResetPasswordInput } from '../dtos/reset-password.dto.js';

/**
 * Validates a password reset token and updates the user's password.
 */
@Injectable()
export class ResetPasswordUseCase extends IResetPasswordUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly hasher: IHasherService,
    private readonly tokenRepository: IVerificationTokenRepository,
  ) {
    super();
  }

  /** @inheritdoc */
  async execute(input: ResetPasswordInput): Promise<void> {
    const password = Password.create(input.newPassword);

    const tokenHash = this.hasher.hashOtp(input.token);
    const record = await this.tokenRepository.findByTokenHash(
      tokenHash,
      TokenType.PASSWORD_RESET,
    );

    if (!record) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    const passwordHash = await this.hasher.hashPassword(password.getValue());
    await this.userRepository.updatePassword(record.userId, passwordHash);

    await this.tokenRepository.deleteByUserAndType(
      record.userId,
      TokenType.PASSWORD_RESET,
    );
  }
}
