import { Injectable } from '@nestjs/common';
import { Mailer } from '@nestjs/mail';

import { IMailerService } from '../../application/interfaces/ports/mailer.interface.js';
import { VerificationMail } from '../mail/verification.mail.js';
import { PasswordResetMail } from '../mail/password-reset.mail.js';

/**
 * {@link IMailerService} adapter backed by {@link Mailer} from `@nestjs/mail`.
 */
@Injectable()
export class MailerService extends IMailerService {
  constructor(private readonly mailer: Mailer) {
    super();
  }

  /** @param to - Recipient email address */
  async sendVerificationEmail(to: string, otp: string): Promise<void> {
    await this.mailer.send(VerificationMail, { to, data: { otp } });
  }

  /** @param to - Recipient email address */
  async sendPasswordResetEmail(to: string, resetUrl: string): Promise<void> {
    await this.mailer.send(PasswordResetMail, { to, data: { resetUrl } });
  }
}
