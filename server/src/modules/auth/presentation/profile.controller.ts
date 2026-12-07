import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { ok, type ApiResponse } from '@url-shortener/shared';

import { IGetProfileUseCase } from '../application/interfaces/use-cases/get-profile.usecase.interface.js';
import type { ProfileOutput } from '../application/dtos/profile.dto.js';

/**
 * Handles user profile endpoints.
 */
@Controller('api/users')
export class ProfileController {
  constructor(private readonly getProfileUseCase: IGetProfileUseCase) {}

  /**
   * Returns the authenticated user's profile.
   * @param userId - The authenticated user's ID (from JWT)
   * @returns The user's profile data
   */
  @Get('me')
  @HttpCode(HttpStatus.OK)
  async getProfile(
    @CurrentUser('id') userId: string,
  ): Promise<ApiResponse<ProfileOutput>> {
    const profile = await this.getProfileUseCase.execute(userId);
    return ok('Profile retrieved successfully', profile);
  }
}
