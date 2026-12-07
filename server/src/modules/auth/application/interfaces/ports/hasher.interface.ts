/**
 * Abstract contract for hashing.
 * Passwords use bcrypt (async, salted). Tokens and OTPs use SHA-256 (sync).
 */
export abstract class IHasherService {
  /** @param plain - Raw password */
  abstract hashPassword(plain: string): Promise<string>;
  /** @param plain - Raw password to check against stored hash */
  abstract comparePassword(plain: string, hashed: string): Promise<boolean>;

  /** @param otp - Plain-text OTP code */
  abstract hashOtp(otp: string): string;
  /** @param otp - Plain-text OTP to check against stored hash */
  abstract compareOtp(otp: string, hashed: string): boolean;

  /** @param token - Raw access token */
  abstract hashAccessToken(token: string): string;
  /** @param token - Raw access token to check against stored hash */
  abstract compareAccessToken(token: string, hashed: string): boolean;

  /** @param token - Raw refresh token */
  abstract hashRefreshToken(token: string): string;
  /** @param token - Raw refresh token to check against stored hash */
  abstract compareRefreshToken(token: string, hashed: string): boolean;
}
