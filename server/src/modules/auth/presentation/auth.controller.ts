import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ok, type ApiResponse } from '@url-shortener/shared';

import { ISignupUseCase } from '../application/interfaces/use-cases/signup.usecase.interface.js';
import { IVerifyOtpUseCase } from '../application/interfaces/use-cases/verify-otp.usecase.interface.js';
import { IResendOtpUseCase } from '../application/interfaces/use-cases/resend-otp.usecase.interface.js';
import type { SignupInput } from '../application/dtos/signup.dto.js';
import type { VerifyOtpInput } from '../application/dtos/verify-otp.dto.js';
import type { ResendOtpInput } from '../application/dtos/resend-otp.dto.js';
import { signupSchema } from './schemas/signup.schema.js';
import { verifyOtpSchema } from './schemas/verify-otp.schema.js';
import { resendOtpSchema } from './schemas/resend-otp.schema.js';

/**
 * Handles authentication endpoints for local email/password auth.
 */
@Controller('api/auth')
export class AuthController {
  constructor(
    private readonly signupUseCase: ISignupUseCase,
    private readonly verifyOtpUseCase: IVerifyOtpUseCase,
    private readonly resendOtpUseCase: IResendOtpUseCase,
  ) {}

  /**
   * Registers a new user and sends an OTP verification email.
   * @param body - Signup payload (name, email, password)
   * @returns Success message
   */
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
  @Post('resend-otp')
  @HttpCode(HttpStatus.OK)
  async resendOtp(
    @Body({ schema: resendOtpSchema }) body: ResendOtpInput,
  ): Promise<ApiResponse<never>> {
    await this.resendOtpUseCase.execute(body);
    return ok('If that email is registered, a new OTP has been sent.');
  }
}
