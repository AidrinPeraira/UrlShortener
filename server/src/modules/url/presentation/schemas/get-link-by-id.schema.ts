import { z } from 'zod';

export const getLinkByIdQuerySchema = z.object({
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  granularity: z.enum(['day', 'hour']).default('day'),
});
