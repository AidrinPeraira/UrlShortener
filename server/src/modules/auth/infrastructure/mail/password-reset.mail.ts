import { Injectable } from '@nestjs/common';
import type { Mailable, MailContent, MailRenderContext } from '@nestjs/mail';

interface PasswordResetMailData {
  resetUrl: string;
}

/**
 * Mail class for password reset emails.
 */
@Injectable()
export class PasswordResetMail implements Mailable<PasswordResetMailData> {
  render(data: PasswordResetMailData, _context: MailRenderContext): MailContent {
    return {
      subject: 'Reset your password',
      text: `Click the link below to reset your password. It expires in 1 hour.\n\n${data.resetUrl}`,
    };
  }
}
