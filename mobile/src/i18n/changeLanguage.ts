import { useLanguageStore } from '@/store/languageStore';
import { setI18nLanguage } from '.';
import { Language } from './languages';

/**
 * The only way to switch language. The store goes first: it flips the layout and
 * the language in the query keys, so when i18next re-renders the screens they
 * already ask for content in the new language.
 */
export function changeLanguage(language: Language) {
  useLanguageStore.getState().setLanguage(language);
  setI18nLanguage(language);
}
