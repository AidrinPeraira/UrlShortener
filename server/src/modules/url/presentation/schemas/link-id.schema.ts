import { z } from 'zod';

export const linkIdSchema = z.string().regex(/^\d+$/, 'Link ID must be a numeric string');
