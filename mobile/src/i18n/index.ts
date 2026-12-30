import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import ur from './locales/ur.json';
import { DEFAULT_LANGUAGE, Language } from './languages';

export const resources = {
  en: { translation: en },
  ur: { translation: ur },
} as const;

/** Starts in the default language; App switches to the saved one before the first screen. */
i18n.use(initReactI18next).init({
  resources,
  lng: DEFAULT_LANGUAGE,
  fallbackLng: 'en',
  interpolation: { escapeValue: false }, // React already escapes
  returnNull: false,
});

export function setI18nLanguage(language: Language) {
  if (i18n.language !== language) {
    i18n.changeLanguage(language);
  }
}

export default i18n;
