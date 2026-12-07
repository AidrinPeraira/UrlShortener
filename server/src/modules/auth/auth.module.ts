import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MailModule, ResendTransport } from '@nestjs/mail';

import { IUserRepository } from './application/interfaces/repositories/user-repository.interface.js';
import { IHasherService } from './application/interfaces/ports/hasher.interface.js';
import { IVerificationTokenRepository } from './application/interfaces/ports/verification-token-repository.interface.js';
import { IMailerService } from './application/interfaces/ports/mailer.interface.js';
import { ISignupUseCase } from './application/interfaces/use-cases/signup.usecase.interface.js';
import { IVerifyOtpUseCase } from './application/interfaces/use-cases/verify-otp.usecase.interface.js';
import { IResendOtpUseCase } from './application/interfaces/use-cases/resend-otp.usecase.interface.js';

import { UserRepository } from './infrastructure/persistence/user.repository.js';
import { HasherService } from './infrastructure/adapters/hasher.service.js';
import { VerificationTokenRepository } from './infrastructure/persistence/verification-token.repository.js';
import { MailerService } from './infrastructure/adapters/mailer.service.js';

import { SignupUseCase } from './application/use-cases/signup.usecase.js';
import { VerifyOtpUseCase } from './application/use-cases/verify-otp.usecase.js';
import { ResendOtpUseCase } from './application/use-cases/resend-otp.usecase.js';

import { VerificationMail } from './infrastructure/mail/verification.mail.js';
import { PasswordResetMail } from './infrastructure/mail/password-reset.mail.js';

import { AuthController } from './presentation/auth.controller.js';

/**
 * Auth feature module — wires use cases, repositories, adapters and mail.
 */
@Module({
  controllers: [AuthController],
  imports: [
    MailModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        transport: new ResendTransport({
          apiKey: config.getOrThrow<string>('RESEND_API_KEY'),
        }),
        from: config.getOrThrow<string>('RESEND_EMAIL_FROM'),
      }),
    }),
  ],
  providers: [
    VerificationMail,
    PasswordResetMail,

    { provide: IUserRepository, useClass: UserRepository },
    { provide: IHasherService, useClass: HasherService },
    { provide: IVerificationTokenRepository, useClass: VerificationTokenRepository },
    { provide: IMailerService, useClass: MailerService },

    { provide: ISignupUseCase, useClass: SignupUseCase },
    { provide: IVerifyOtpUseCase, useClass: VerifyOtpUseCase },
    { provide: IResendOtpUseCase, useClass: ResendOtpUseCase },
  ],
  exports: [ISignupUseCase, IVerifyOtpUseCase, IResendOtpUseCase],
})
export class AuthModule {}
