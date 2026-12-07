import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { CurrentUser, Public } from '@nestjs/authentication';
import { ok, type ApiResponse } from '@url-shortener/shared';

import { ISignupUseCase } from '../application/interfaces/use-cases/signup.usecase.interface.js';
import { IVerifyOtpUseCase } from '../application/interfaces/use-cases/verify-otp.usecase.interface.js';
import { IResendOtpUseCase } from '../application/interfaces/use-cases/resend-otp.usecase.interface.js';
import { ILoginUseCase } from '../application/interfaces/use-cases/login.usecase.interface.js';
import { IForgotPasswordUseCase } from '../application/interfaces/use-cases/forgot-password.usecase.interface.js';
import { IResetPasswordUseCase } from '../application/interfaces/use-cases/reset-password.usecase.interface.js';
import { ILogoutUseCase } from '../application/interfaces/use-cases/logout.usecase.interface.js';
import { IChangePasswordUseCase } from '../application/interfaces/use-cases/change-password.usecase.interface.js';
import { IRefreshTokenUseCase } from '../application/interfaces/use-cases/refresh-token.usecase.interface.js';
import type { SignupInput } from '../application/dtos/signup.dto.js';
import type { VerifyOtpInput } from '../application/dtos/verify-otp.dto.js';
import type { ResendOtpInput } from '../application/dtos/resend-otp.dto.js';
import type { LoginInput, LoginOutput } from '../application/dtos/login.dto.js';
import type { ForgotPasswordInput } from '../application/dtos/forgot-password.dto.js';
import type { ResetPasswordInput } from '../application/dtos/reset-password.dto.js';
import type { LogoutInput } from '../application/dtos/logout.dto.js';
import type { ChangePasswordInput } from '../application/dtos/change-password.dto.js';
import type { RefreshTokenInput } from '../application/dtos/refresh-token.dto.js';
import type { TokenPair } from '../application/interfaces/ports/token-service.interface.js';
import { signupSchema } from './schemas/signup.schema.js';
import { verifyOtpSchema } from './schemas/verify-otp.schema.js';
import { resendOtpSchema } from './schemas/resend-otp.schema.js';
import { loginSchema } from './schemas/login.schema.js';
import { forgotPasswordSchema } from './schemas/forgot-password.schema.js';
import { resetPasswordSchema } from './schemas/reset-password.schema.js';
import { logoutSchema } from './schemas/logout.schema.js';
import { changePasswordSchema } from './schemas/change-password.schema.js';
import { refreshTokenSchema } from './schemas/refresh-token.schema.js';

/**
 * Handles authentication endpoints for local email/password auth.
 */
@Controller('api/auth')
export class AuthController {
  constructor(
    private readonly signupUseCase: ISignupUseCase,
    private readonly verifyOtpUseCase: IVerifyOtpUseCase,
    private readonly resendOtpUseCase: IResendOtpUseCase,
    private readonly loginUseCase: ILoginUseCase,
    private readonly forgotPasswordUseCase: IForgotPasswordUseCase,
    private readonly resetPasswordUseCase: IResetPasswordUseCase,
    private readonly logoutUseCase: ILogoutUseCase,
    private readonly changePasswordUseCase: IChangePasswordUseCase,
    private readonly refreshTokenUseCase: IRefreshTokenUseCase,
  ) {}

  /**
   * Registers a new user and sends an OTP verification email.
   * @param body - Signup payload (name, email, password)
   * @returns Success message
   */
  @Public()
  @Post('signup')
  @HttpCode(HttpStatus.CREATED)
  async signup(
    @Body({ schema: signupSchema }) body: SignupInput,
  ): Promise<ApiResponse<never>> {
    await this.signupUseCase.execute(body);
    return ok('Account created. Please check your email to verify.');
  }

  /**
   * Verifies a user's email using the OTP sent after signup.
   * @param body - Verify OTP payload (email, otp)
   * @returns Success message
   */
  @Public()
  @Post('verify-otp')
  @HttpCode(HttpStatus.OK)
  async verifyOtp(
    @Body({ schema: verifyOtpSchema }) body: VerifyOtpInput,
  ): Promise<ApiResponse<never>> {
    await this.verifyOtpUseCase.execute(body);
    return ok('Email verified successfully.');
  }

  /**
   * Resends the OTP verification email.
   * @param body - Resend OTP payload (email)
   * @returns Success message (always, to prevent email enumeration)
   */
  @Public()
  @Post('resend-otp')
  @HttpCode(HttpStatus.OK)
  async resendOtp(
    @Body({ schema: resendOtpSchema }) body: ResendOtpInput,
  ): Promise<ApiResponse<never>> {
    await this.resendOtpUseCase.execute(body);
    return ok('If that email is registered, a new OTP has been sent.');
  }

  /**
   * Authenticates a user and returns an access/refresh token pair.
   * @param body - Login payload (email, password)
   * @returns Token pair and basic user info
   */
  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body({ schema: loginSchema }) body: LoginInput,
  ): Promise<ApiResponse<LoginOutput>> {
    const result = await this.loginUseCase.execute(body);
    return ok('Login successful', result);
  }

  /**
   * Sends a password reset email if the account exists. Always returns success.
   * @param body - Forgot password payload (email)
   * @returns Success message (always, to prevent email enumeration)
   */
  @Public()
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  async forgotPassword(
    @Body({ schema: forgotPasswordSchema }) body: ForgotPasswordInput,
  ): Promise<ApiResponse<never>> {
    await this.forgotPasswordUseCase.execute(body);
    return ok('If that email is registered, a password reset link has been sent.');
  }

  /**
   * Validates the reset token and updates the user's password.
   * @param body - Reset password payload (token, newPassword, confirmPassword)
   * @returns Success message
   */
  @Public()
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  async resetPassword(
    @Body({ schema: resetPasswordSchema }) body: ResetPasswordInput,
  ): Promise<ApiResponse<never>> {
    await this.resetPasswordUseCase.execute(body);
    return ok('Password has been reset successfully.');
  }

  /**
   * Logs the user out by revoking their refresh token.
   * @param body - Logout payload (refreshToken)
   * @returns Success message
   */
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(
    @Body({ schema: logoutSchema }) body: LogoutInput,
  ): Promise<ApiResponse<never>> {
    await this.logoutUseCase.execute(body);
    return ok('Logged out successfully.');
  }

  /**
   * Changes the authenticated user's password.
   * @param userId - The authenticated user's ID (from JWT)
   * @param body - Change password payload (currentPassword, newPassword, confirmPassword)
   * @returns Success message
   */
  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  async changePassword(
    @CurrentUser('id') userId: string,
    @Body({ schema: changePasswordSchema })
    body: { currentPassword: string; newPassword: string },
  ): Promise<ApiResponse<never>> {
    await this.changePasswordUseCase.execute({ userId, ...body });
    return ok('Password changed successfully.');
  }

  /**
   * Exchanges a valid refresh token for a new access/refresh pair.
   * @param body - Refresh token payload (refreshToken)
   * @returns A fresh token pair
   */
  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Body({ schema: refreshTokenSchema }) body: RefreshTokenInput,
  ): Promise<ApiResponse<TokenPair>> {
    const tokens = await this.refreshTokenUseCase.execute(body);
    return ok('Token refreshed successfully', tokens);
  }
}
