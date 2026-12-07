import { createHash } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

import { IHasherService } from '../../application/interfaces/ports/hasher.interface.js';

const SALT_ROUNDS = 10;

/**
 * Hashing implementation: bcrypt for passwords, SHA-256 for tokens and OTPs.
 */
@Injectable()
export class HasherService extends IHasherService {
  async hashPassword(plain: string): Promise<string> {
    return bcrypt.hash(plain, SALT_ROUNDS);
  }

  async comparePassword(plain: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(plain, hashed);
  }

  hashOtp(otp: string): string {
    return this.sha256(otp);
  }

  compareOtp(otp: string, hashed: string): boolean {
    return this.sha256(otp) === hashed;
  }

  hashAccessToken(token: string): string {
    return this.sha256(token);
  }

  compareAccessToken(token: string, hashed: string): boolean {
    return this.sha256(token) === hashed;
  }

  hashRefreshToken(token: string): string {
    return this.sha256(token);
  }

  compareRefreshToken(token: string, hashed: string): boolean {
    return this.sha256(token) === hashed;
  }

  private sha256(data: string): string {
    return createHash('sha256').update(data).digest('hex');
  }
}
