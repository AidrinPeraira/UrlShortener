import { randomInt } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { TokenType } from '@url-shortener/shared';
import { Email } from '../../domain/value-objects/email.vo.js';
import { Password } from '../../domain/value-objects/password.vo.js';
import { UserEntity } from '../../domain/entities/user.entity.js';
import { IUserRepository } from '../interfaces/repositories/user-repository.interface.js';
import { IHasherService } from '../interfaces/ports/hasher.interface.js';
import { IVerificationTokenRepository } from '../interfaces/ports/verification-token-repository.interface.js';
import { IMailerService } from '../interfaces/ports/mailer.interface.js';
import { ISignupUseCase } from '../interfaces/use-cases/signup.usecase.interface.js';
import type { SignupInput } from '../dtos/signup.dto.js';

const OTP_LENGTH = 6;
const OTP_TTL_MS = 10 * 60 * 1000;

/**
 * Registers a new local user, generates an OTP, and sends a verification email.
 */
@Injectable()
export class SignupUseCase extends ISignupUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly hasher: IHasherService,
    private readonly tokenRepository: IVerificationTokenRepository,
    private readonly mailer: IMailerService,
  ) {
    super();
  }

  /** @inheritdoc */
  async execute(input: SignupInput): Promise<void> {
    const email = Email.create(input.email);
    const password = Password.create(input.password);

    const passwordHash = await this.hasher.hashPassword(password.getValue());

    const user = UserEntity.create({
      name: input.name,
      email,
      passwordHash,
    });

    await this.userRepository.save(user);

    const otp = randomInt(10 ** (OTP_LENGTH - 1), 10 ** OTP_LENGTH).toString();
    const otpHash = this.hasher.hashOtp(otp);

    await this.tokenRepository.save({
      userId: user.getId(),
      tokenHash: otpHash,
      type: TokenType.EMAIL_VERIFICATION,
      expiresAt: new Date(Date.now() + OTP_TTL_MS),
    });

    await this.mailer.sendVerificationEmail(email.getValue(), otp);
  }
}
