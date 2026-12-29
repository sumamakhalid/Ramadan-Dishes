import type { TFunction } from 'i18next';
import { z } from 'zod';

/** The ids are saved on the phone, so don't rename them. Labels are in en.json under details.genders. */
export const GENDERS = ['female', 'male', 'other'] as const;

/** Everything is optional; an empty string means "not answered". */
export interface PersonalDetails {
  name: string;
  gender: string;
  /** DD/MM/YYYY, as typed. */
  birthDate: string;
  email: string;
  phone: string;
}

export const NO_DETAILS: PersonalDetails = { name: '', gender: '', birthDate: '', email: '', phone: '' };

const MIN_AGE = 13;
const MAX_AGE = 120;

/** Adds the slashes while someone types: 05031995 becomes 05/03/1995. */
export function formatBirthDate(text: string): string {
  const digits = text.replace(/\D/g, '').slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('/');
}

/** Age in whole years for a DD/MM/YYYY date, or null if that day doesn't exist. */
export function ageFrom(birthDate: string, today = new Date()): number | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(birthDate);
  if (!match) {
    return null;
  }
  const [day, month, year] = match.slice(1).map(Number);
  const date = new Date(year, month - 1, day);
  // 31/02 would silently become 3 March.
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }
  const hadBirthday = today.getMonth() > month - 1 || (today.getMonth() === month - 1 && today.getDate() >= day);
  return today.getFullYear() - year - (hadBirthday ? 0 : 1);
}

/** Empty fields are fine, but what is filled in must make sense. */
export function createDetailsSchema(t: TFunction) {
  const check = (test: (value: string) => boolean, message: string) =>
    z
      .string()
      .trim()
      .refine(value => value === '' || test(value), message);

  return z.object({
    name: z.string().trim().max(100, t('validation.nameLength')),
    gender: check(
      value => (GENDERS as readonly string[]).includes(value),
      t('validation.required', { field: t('details.gender') }),
    ),
    birthDate: check(value => {
      const age = ageFrom(value);
      return age !== null && age >= 0 && age <= MAX_AGE;
    }, t('validation.birthDate')).refine(
      value => (ageFrom(value) ?? MIN_AGE) >= MIN_AGE,
      t('validation.age', { min: MIN_AGE }),
    ),
    email: check(value => z.string().email().safeParse(value).success, t('validation.email')),
    phone: check(
      value => /^\+?[\d\s()-]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, '')),
      t('validation.phone'),
    ),
  });
}

/** Reads saved details back, dropping anything that isn't text. */
export function cleanDetails(value: unknown): PersonalDetails {
  const saved = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>;
  const text = (key: keyof PersonalDetails) => (typeof saved[key] === 'string' ? (saved[key] as string).trim() : '');
  const gender = text('gender');
  return {
    name: text('name'),
    gender: (GENDERS as readonly string[]).includes(gender) ? gender : '',
    birthDate: text('birthDate'),
    email: text('email'),
    phone: text('phone'),
  };
}
