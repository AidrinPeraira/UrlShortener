import { randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TokenType } from '@url-shortener/shared';
import { IUserRepository } from '../interfaces/repositories/user-repository.interface.js';
import { IHasherService } from '../interfaces/ports/hasher.interface.js';
import { IVerificationTokenRepository } from '../interfaces/ports/verification-token-repository.interface.js';
import { IMailerService } from '../interfaces/ports/mailer.interface.js';
import { IForgotPasswordUseCase } from '../interfaces/use-cases/forgot-password.usecase.interface.js';
import type { ForgotPasswordInput } from '../dtos/forgot-password.dto.js';

const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

/**
 * Generates a password reset token and sends it to the user's email.
 * Succeeds silently if the email doesn't exist (prevents enumeration).
 */
@Injectable()
export class ForgotPasswordUseCase extends IForgotPasswordUseCase {
  private readonly frontendUrl: string;

  constructor(
    private readonly userRepository: IUserRepository,
    private readonly hasher: IHasherService,
    private readonly tokenRepository: IVerificationTokenRepository,
    private readonly mailer: IMailerService,
    config: ConfigService,
  ) {
    super();
    this.frontendUrl = config.getOrThrow<string>('FRONTEND_URL');
  }

  /** @inheritdoc */
  async execute(input: ForgotPasswordInput): Promise<void> {
    const user = await this.userRepository.findByEmail(input.email);
    if (!user) return;

    const token = randomBytes(32).toString('hex');
    const tokenHash = this.hasher.hashOtp(token);

    await this.tokenRepository.deleteByUserAndType(
      user.getId(),
      TokenType.PASSWORD_RESET,
    );

    await this.tokenRepository.save({
      userId: user.getId(),
      tokenHash,
      type: TokenType.PASSWORD_RESET,
      expiresAt: new Date(Date.now() + TOKEN_TTL_MS),
    });

    const resetUrl = `${this.frontendUrl}/reset-password?token=${token}`;
    await this.mailer.sendPasswordResetEmail(user.getEmail(), resetUrl);
  }
}
