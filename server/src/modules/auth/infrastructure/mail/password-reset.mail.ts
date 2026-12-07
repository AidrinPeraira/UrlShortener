import { Injectable } from '@nestjs/common';
import type { Mailable, MailContent, MailRenderContext } from '@nestjs/mail';

interface PasswordResetMailData {
  token: string;
}

/**
 * Mail class for password reset emails.
 */
@Injectable()
export class PasswordResetMail implements Mailable<PasswordResetMailData> {
  render(data: PasswordResetMailData, _context: MailRenderContext): MailContent {
    return {
      subject: 'Reset your password',
      text: `Your password reset token is: ${data.token}. It expires in 10 minutes.`,
    };
  }
}
