import { z } from 'zod';

// Messages are i18n keys, translated by the validate middleware.
const email = z.string().trim().toLowerCase().email('validation.invalidEmail');

export const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, 'validation.nameMin').max(60, 'validation.nameMax'),
    email,
    password: z.string().min(8, 'validation.passwordMin').max(100, 'validation.passwordMax'),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email,
    password: z.string().min(1, 'validation.passwordRequired'),
  }),
});
