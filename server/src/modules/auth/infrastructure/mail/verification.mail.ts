import { Injectable } from '@nestjs/common';
import type { Mailable, MailContent, MailRenderContext } from '@nestjs/mail';

interface VerificationMailData {
  otp: string;
}

/**
 * Mail class for OTP verification emails.
 */
@Injectable()
export class VerificationMail implements Mailable<VerificationMailData> {
  render(data: VerificationMailData, _context: MailRenderContext): MailContent {
    return {
      subject: 'Verify your email',
      text: `Your verification code is: ${data.otp}. It expires in 10 minutes.`,
    };
  }
}
