import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  JwtBearerProvider,
  type JwtClaims,
} from '@nestjs/authentication';

import { IUserRepository } from '../../application/interfaces/repositories/user-repository.interface.js';

interface AuthUser {
  id: string;
  name: string;
  email: string;
}

declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: AuthUser;
  }
}

/**
 * Validates JWT access tokens on every authenticated request.
 * Loads the full user from the database so role/status changes take effect immediately.
 */
@Injectable()
export class JwtAuth extends JwtBearerProvider<AuthUser> {
  constructor(
    private readonly userRepository: IUserRepository,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this, { order: 1 });
  }

  /** @param claims - Decoded JWT claims; `sub` holds the user ID */
  async validate({ sub }: JwtClaims): Promise<AuthUser | null> {
    if (!sub) return null;
    const user = await this.userRepository.findById(sub);
    if (!user) return null;

    return {
      id: user.getId(),
      name: user.getName(),
      email: user.getEmail(),
    };
  }
}
