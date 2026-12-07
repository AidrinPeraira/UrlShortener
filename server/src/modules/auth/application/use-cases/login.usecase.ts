import { Injectable, UnauthorizedException } from '@nestjs/common';
import { IUserRepository } from '../interfaces/repositories/user-repository.interface.js';
import { IHasherService } from '../interfaces/ports/hasher.interface.js';
import { ITokenService } from '../interfaces/ports/token-service.interface.js';
import { ILoginUseCase } from '../interfaces/use-cases/login.usecase.interface.js';
import type { LoginInput, LoginOutput } from '@url-shortener/shared';

// Pre-computed bcrypt hash used when no user is found, so bcrypt.compare
// always runs and the response time doesn't reveal which emails exist.
const DUMMY_BCRYPT_HASH =
  '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';

/**
 * Authenticates a user with email and password, then issues a token pair.
 */
@Injectable()
export class LoginUseCase extends ILoginUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly hasher: IHasherService,
    private readonly tokenService: ITokenService,
  ) {
    super();
  }

  /** @inheritdoc */
  async execute(input: LoginInput): Promise<LoginOutput> {
    const user = await this.userRepository.findByEmail(input.email);

    const valid = await this.hasher.comparePassword(
      input.password,
      user?.getPasswordHash() ?? DUMMY_BCRYPT_HASH,
    );

    if (!valid || !user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (!user.getIsVerified()) {
      throw new UnauthorizedException(
        'Please verify your email before logging in',
      );
    }

    const tokens = await this.tokenService.issue(user.getId());

    return {
      ...tokens,
      user: {
        id: user.getId(),
        name: user.getName(),
        email: user.getEmail(),
      },
    };
  }
}
