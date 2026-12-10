import { z } from 'zod';
import type { TranslationDict } from '../../shared/i18n/locales/en';

// Same rules as the server (server/src/modules/auth/auth.validation.js).
// They take `t` so error messages follow the current language.

export function createLoginSchema(t: TranslationDict) {
  return z.object({
    email: z.string().trim().email(t.validation.invalidEmail),
    password: z.string().min(1, t.validation.passwordRequired),
  });
}

export function createRegisterSchema(t: TranslationDict) {
  return z.object({
    name: z.string().trim().min(2, t.validation.nameMin).max(60, t.validation.nameMax),
    email: z.string().trim().email(t.validation.invalidEmail),
    password: z.string().min(8, t.validation.passwordMin).max(100, t.validation.passwordMax),
  });
}

export type LoginFormValues = z.infer<ReturnType<typeof createLoginSchema>>;
export type RegisterFormValues = z.infer<ReturnType<typeof createRegisterSchema>>;
