const BASE62_CHARS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** Encodes a numeric ID into a Base62 short code. */
export class ShortCode {
  /**
   * @param id - The auto-incremented link ID from the database
   * @returns A Base62-encoded string
   */
  static fromId(id: bigint): string {
    if (id <= 0n) {
      throw new Error('ID must be a positive integer');
    }

    let num = id;
    let result = '';

    while (num > 0n) {
      result = BASE62_CHARS[Number(num % 62n)] + result;
      num = num / 62n;
    }

    return result;
  }
}
