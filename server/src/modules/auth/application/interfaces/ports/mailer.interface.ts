/**
 * Abstract contract for sending emails.
 * Implemented in the infrastructure layer (e.g. SMTP, SendGrid, Resend).
 */
export abstract class IMailerService {
  /**
   * Sends an email verification OTP to the user.
   * @param to - Recipient email address
   * @param otp - The plain-text OTP code
   */
  abstract sendVerificationEmail(to: string, otp: string): Promise<void>;

  /**
   * Sends a password reset email to the user.
   * @param to - Recipient email address
   * @param resetUrl - The full password reset URL (includes token as a query param)
   */
  abstract sendPasswordResetEmail(to: string, resetUrl: string): Promise<void>;
}
