import { z } from 'zod';

export const profileUpdateSchema = z
  .object({
    phone: z.string().trim().max(30).nullable().optional(),
    language: z.enum(['en', 'am', 'om']).optional(),
    notifyInApp: z.boolean().optional(),
    notifyEmail: z.boolean().optional(),
    digestMode: z.enum(['NONE', 'DAILY']).optional(),
    digestTime: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, 'Use HH:MM 24-hour format.')
      .nullable()
      .optional(),
  })
  .strict();
