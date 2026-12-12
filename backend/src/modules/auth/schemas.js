import { z } from 'zod';

export const devLoginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
});

export const googleLoginSchema = z.object({
  idToken: z.string().min(10, 'Google ID token is required.'),
});
