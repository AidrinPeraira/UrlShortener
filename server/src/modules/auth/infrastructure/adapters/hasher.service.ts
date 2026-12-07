import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

import { IHasherService } from '../../application/ports/hasher.interface.js';

const SALT_ROUNDS = 10;

/**
 * Bcrypt implementation of the {@link IHasherService} port.
 */
@Injectable()
export class PasswordHasherService extends IHasherService {
  /** @inheritdoc */
  async hash(plain: string): Promise<string> {
    return bcrypt.hash(plain, SALT_ROUNDS);
  }

  /** @inheritdoc */
  async compare(plain: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(plain, hashed);
  }
}
