import { Injectable, UnauthorizedException } from '@nestjs/common';
import { Password } from '../../domain/value-objects/password.vo.js';
import { IUserRepository } from '../interfaces/repositories/user-repository.interface.js';
import { IHasherService } from '../interfaces/ports/hasher.interface.js';
import { IChangePasswordUseCase } from '../interfaces/use-cases/change-password.usecase.interface.js';
import type { ChangePasswordInput } from '../dtos/change-password.dto.js';

/**
 * Verifies the current password and updates to a new one.
 */
@Injectable()
export class ChangePasswordUseCase extends IChangePasswordUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly hasher: IHasherService,
  ) {
    super();
  }

  /** @inheritdoc */
  async execute(input: ChangePasswordInput): Promise<void> {
    const password = Password.create(input.newPassword);

    const user = await this.userRepository.findById(input.userId);
    if (!user || !user.getPasswordHash()) {
      throw new UnauthorizedException('Invalid current password');
    }

    const valid = await this.hasher.comparePassword(
      input.currentPassword,
      user.getPasswordHash()!,
    );
    if (!valid) {
      throw new UnauthorizedException('Invalid current password');
    }

    const passwordHash = await this.hasher.hashPassword(password.getValue());
    await this.userRepository.updatePassword(user.getId(), passwordHash);
  }
}
