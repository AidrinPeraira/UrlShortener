import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MailModule, ResendTransport } from '@nestjs/mail';

import { IUserRepository } from './application/interfaces/repositories/user-repository.interface.js';
import { IHasherService } from './application/interfaces/ports/hasher.interface.js';
import { IVerificationTokenRepository } from './application/interfaces/ports/verification-token-repository.interface.js';
import { IMailerService } from './application/interfaces/ports/mailer.interface.js';
import { ITokenService } from './application/interfaces/ports/token-service.interface.js';
import { ISignupUseCase } from './application/interfaces/use-cases/signup.usecase.interface.js';
import { IVerifyOtpUseCase } from './application/interfaces/use-cases/verify-otp.usecase.interface.js';
import { IResendOtpUseCase } from './application/interfaces/use-cases/resend-otp.usecase.interface.js';
import { ILoginUseCase } from './application/interfaces/use-cases/login.usecase.interface.js';
import { IForgotPasswordUseCase } from './application/interfaces/use-cases/forgot-password.usecase.interface.js';
import { IResetPasswordUseCase } from './application/interfaces/use-cases/reset-password.usecase.interface.js';
import { ILogoutUseCase } from './application/interfaces/use-cases/logout.usecase.interface.js';
import { IChangePasswordUseCase } from './application/interfaces/use-cases/change-password.usecase.interface.js';
import { IRefreshTokenUseCase } from './application/interfaces/use-cases/refresh-token.usecase.interface.js';
import { IGetProfileUseCase } from './application/interfaces/use-cases/get-profile.usecase.interface.js';

import { UserRepository } from './infrastructure/persistence/user.repository.js';
import { HasherService } from './infrastructure/adapters/hasher.service.js';
import { VerificationTokenRepository } from './infrastructure/persistence/verification-token.repository.js';
import { MailerService } from './infrastructure/adapters/mailer.service.js';
import { TokenServiceAdapter } from './infrastructure/adapters/token.service.js';
import { JwtAuth } from './infrastructure/providers/jwt-bearer.provider.js';
import { DrizzleRefreshTokenStore } from './infrastructure/persistence/refresh-token.store.js';

import { SignupUseCase } from './application/use-cases/signup.usecase.js';
import { VerifyOtpUseCase } from './application/use-cases/verify-otp.usecase.js';
import { ResendOtpUseCase } from './application/use-cases/resend-otp.usecase.js';
import { LoginUseCase } from './application/use-cases/login.usecase.js';
import { ForgotPasswordUseCase } from './application/use-cases/forgot-password.usecase.js';
import { ResetPasswordUseCase } from './application/use-cases/reset-password.usecase.js';
import { LogoutUseCase } from './application/use-cases/logout.usecase.js';
import { ChangePasswordUseCase } from './application/use-cases/change-password.usecase.js';
import { RefreshTokenUseCase } from './application/use-cases/refresh-token.usecase.js';
import { GetProfileUseCase } from './application/use-cases/get-profile.usecase.js';

import { VerificationMail } from './infrastructure/mail/verification.mail.js';
import { PasswordResetMail } from './infrastructure/mail/password-reset.mail.js';

import { AuthController } from './presentation/auth.controller.js';
import { ProfileController } from './presentation/profile.controller.js';

/**
 * Auth feature module — wires use cases, repositories, adapters and mail.
 */
@Module({
  controllers: [AuthController, ProfileController],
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
    { provide: ITokenService, useClass: TokenServiceAdapter },
    JwtAuth,
    DrizzleRefreshTokenStore,

    { provide: ISignupUseCase, useClass: SignupUseCase },
    { provide: IVerifyOtpUseCase, useClass: VerifyOtpUseCase },
    { provide: IResendOtpUseCase, useClass: ResendOtpUseCase },
    { provide: ILoginUseCase, useClass: LoginUseCase },
    { provide: IForgotPasswordUseCase, useClass: ForgotPasswordUseCase },
    { provide: IResetPasswordUseCase, useClass: ResetPasswordUseCase },
    { provide: ILogoutUseCase, useClass: LogoutUseCase },
    { provide: IChangePasswordUseCase, useClass: ChangePasswordUseCase },
    { provide: IRefreshTokenUseCase, useClass: RefreshTokenUseCase },
    { provide: IGetProfileUseCase, useClass: GetProfileUseCase },
  ],
  exports: [
    ISignupUseCase,
    IVerifyOtpUseCase,
    IResendOtpUseCase,
    ILoginUseCase,
    IForgotPasswordUseCase,
    IResetPasswordUseCase,
    ILogoutUseCase,
    IChangePasswordUseCase,
    IRefreshTokenUseCase,
    IGetProfileUseCase,
  ],
})
export class AuthModule {}
