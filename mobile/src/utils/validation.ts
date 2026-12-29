import type { TFunction } from 'i18next';
import { z } from 'zod';

/*
 * Zod schemas for the auth forms. Messages come from i18n, so build them with
 * the current t() (see useAuthSchemas).
 * Rules mirror the Laravel Form Requests (password: 8+ chars, a letter and a number).
 */
export function createAuthSchemas(t: TFunction) {
  const required = (fieldKey: string) => t('validation.required', { field: t(fieldKey) });

  const email = z.string().trim().min(1, required('auth.email')).email(t('validation.email'));

  const newPassword = z
    .string()
    .min(1, required('auth.password'))
    .min(8, t('validation.passwordLength'))
    .regex(/[A-Za-z]/, t('validation.passwordStrength'))
    .regex(/\d/, t('validation.passwordStrength'));

  const confirmation = z.string().min(1, required('auth.confirmPassword'));

  const login = z.object({
    email,
    password: z.string().min(1, required('auth.password')),
  });

  const register = z
    .object({
      name: z.string().trim().min(1, required('auth.name')).max(100, t('validation.nameLength')),
      email,
      password: newPassword,
      password_confirmation: confirmation,
    })
    .refine(v => v.password === v.password_confirmation, {
      path: ['password_confirmation'],
      message: t('validation.passwordMatch'),
    });

  const forgot = z.object({ email });

  const reset = z
    .object({
      otp: z.string().regex(/^\d{6}$/, t('validation.otp')),
      password: newPassword,
      password_confirmation: confirmation,
    })
    .refine(v => v.password === v.password_confirmation, {
      path: ['password_confirmation'],
      message: t('validation.passwordMatch'),
    });

  return { login, register, forgot, reset };
}

export type AuthSchemas = ReturnType<typeof createAuthSchemas>;
export type LoginValues = z.infer<AuthSchemas['login']>;
export type RegisterValues = z.infer<AuthSchemas['register']>;
export type ForgotValues = z.infer<AuthSchemas['forgot']>;
export type ResetValues = z.infer<AuthSchemas['reset']>;
