export type Language = 'en' | 'ur';

export const LANGUAGES: Language[] = ['en', 'ur'];

export const DEFAULT_LANGUAGE: Language = 'en';

export const RTL_LANGUAGES: Language[] = ['ur'];

export const isLanguage = (value: unknown): value is Language => LANGUAGES.includes(value as Language);

export const isRTLLanguage = (language: Language) => RTL_LANGUAGES.includes(language);
