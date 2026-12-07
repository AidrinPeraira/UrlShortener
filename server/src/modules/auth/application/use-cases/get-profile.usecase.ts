import { Injectable, NotFoundException } from '@nestjs/common';
import { IGetProfileUseCase } from '../interfaces/use-cases/get-profile.usecase.interface.js';
import { IUserRepository } from '../interfaces/repositories/user-repository.interface.js';
import type { ProfileOutput } from '../dtos/profile.dto.js';

/**
 * Retrieves the authenticated user's profile from the database.
 */
@Injectable()
export class GetProfileUseCase extends IGetProfileUseCase {
  constructor(private readonly userRepository: IUserRepository) {
    super();
  }

  /**
   * @param userId - The authenticated user's ID
   * @returns The user's profile data
   */
  async execute(userId: string): Promise<ProfileOutput> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      id: user.getId(),
      name: user.getName(),
      email: user.getEmail(),
      isVerified: user.getIsVerified(),
      authProvider: user.getAuthProvider(),
      accountStatus: user.getAccountStatus(),
      createdAt: user.getCreatedAt(),
    };
  }
}
