import { randomInt } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { TokenType } from '@url-shortener/shared';
import { IUserRepository } from '../interfaces/repositories/user-repository.interface.js';
import { IHasherService } from '../interfaces/ports/hasher.interface.js';
import { IVerificationTokenRepository } from '../interfaces/ports/verification-token-repository.interface.js';
import { IMailerService } from '../interfaces/ports/mailer.interface.js';
import { IResendOtpUseCase } from '../interfaces/use-cases/resend-otp.usecase.interface.js';
import type { ResendOtpInput } from '../dtos/resend-otp.dto.js';

const OTP_LENGTH = 6;
const OTP_TTL_MS = 10 * 60 * 1000;

/**
 * Resends the OTP verification email.
 * Succeeds silently if the email doesn't exist (prevents enumeration).
 */
@Injectable()
export class ResendOtpUseCase extends IResendOtpUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly hasher: IHasherService,
    private readonly tokenRepository: IVerificationTokenRepository,
    private readonly mailer: IMailerService,
  ) {
    super();
  }

  /** @inheritdoc */
  async execute(input: ResendOtpInput): Promise<void> {
    const user = await this.userRepository.findByEmail(input.email);
    if (!user || user.getIsVerified()) {
      return;
    }

    const otp = randomInt(10 ** (OTP_LENGTH - 1), 10 ** OTP_LENGTH).toString();
    const otpHash = this.hasher.hashOtp(otp);

    await this.tokenRepository.deleteByUserAndType(
      user.getId(),
      TokenType.EMAIL_VERIFICATION,
    );

    await this.tokenRepository.save({
      userId: user.getId(),
      tokenHash: otpHash,
      type: TokenType.EMAIL_VERIFICATION,
      expiresAt: new Date(Date.now() + OTP_TTL_MS),
    });

    await this.mailer.sendVerificationEmail(user.getEmail(), otp);
  }
}
