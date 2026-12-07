import { randomBytes } from 'node:crypto';

const BASE62_CHARS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

const MIN_ID = 62n ** 6n;
const MAX_ID = 62n ** 7n - 1n;
const RANGE = MAX_ID - MIN_ID + 1n;

/** Generates and encodes random Base62 short codes. */
export class ShortCode {
  /**
   * Generates a random bigint in [62^6, 62^7-1] and Base62-encodes it to a 7-character short code.
   * @returns A 7-character Base62 string and its numeric ID
   */
  static generate(): { id: bigint; code: string } {
    const buf = randomBytes(8);
    const raw = buf.readBigUInt64BE() % RANGE;
    const id = raw + MIN_ID;
    return { id, code: ShortCode.encode(id) };
  }

  /**
   * Base62-encodes a positive bigint.
   * @param num - A positive bigint
   * @returns The Base62-encoded string
   */
  static encode(num: bigint): string {
    if (num <= 0n) {
      throw new Error('Value must be a positive integer');
    }

    let n = num;
    let result = '';

    while (n > 0n) {
      result = BASE62_CHARS[Number(n % 62n)] + result;
      n = n / 62n;
    }

    return result;
  }
}
