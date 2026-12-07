import { BadRequestException } from '@nestjs/common';

const MAX_URL_LENGTH = 2048;
const ALLOWED_PROTOCOLS = ['http:', 'https:'];

/** Validated long URL. Guarantees the value is a well-formed HTTP(S) URL within length limits. */
export class Url {
  private constructor(private readonly value: string) {}

  /**
   * @param raw - The URL string to validate
   * @returns A Url value object
   * @throws BadRequestException if the URL is invalid or too long
   */
  static create(raw: string): Url {
    if (raw.length > MAX_URL_LENGTH) {
      throw new BadRequestException(`URL must not exceed ${MAX_URL_LENGTH} characters`);
    }

    let parsed: URL;
    try {
      parsed = new URL(raw);
    } catch {
      throw new BadRequestException('Invalid URL format');
    }

    if (!ALLOWED_PROTOCOLS.includes(parsed.protocol)) {
      throw new BadRequestException('URL must use http or https protocol');
    }

    return new Url(raw);
  }

  /** @returns The validated URL string */
  getValue(): string {
    return this.value;
  }
}
