import { z } from 'zod';

export const shortCodeSchema = z
  .string()
  .min(1)
  .max(7)
  .regex(/^[A-Za-z0-9]+$/);
