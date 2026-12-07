import { Injectable, BadRequestException } from '@nestjs/common';
import { TokenType } from '@url-shortener/shared';
import { IUserRepository } from '../interfaces/repositories/user-repository.interface.js';
import { IHasherService } from '../interfaces/ports/hasher.interface.js';
import { IVerificationTokenRepository } from '../interfaces/ports/verification-token-repository.interface.js';
import { IVerifyOtpUseCase } from '../interfaces/use-cases/verify-otp.usecase.interface.js';
import type { VerifyOtpInput } from '../dtos/verify-otp.dto.js';

/**
 * Verifies a user's email address using the OTP sent after signup.
 */
@Injectable()
export class VerifyOtpUseCase extends IVerifyOtpUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly hasher: IHasherService,
    private readonly tokenRepository: IVerificationTokenRepository,
  ) {
    super();
  }

  /** @inheritdoc */
  async execute(input: VerifyOtpInput): Promise<void> {
    const user = await this.userRepository.findByEmail(input.email);
    if (!user) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    const token = await this.tokenRepository.findValidToken(
      user.getId(),
      TokenType.EMAIL_VERIFICATION,
    );
    if (!token) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    if (!this.hasher.compareOtp(input.otp, token.tokenHash)) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    await this.userRepository.markEmailVerified(user.getId());
    await this.tokenRepository.deleteByUserAndType(
      user.getId(),
      TokenType.EMAIL_VERIFICATION,
    );
  }
}
