import { create } from 'zustand';
import { DEFAULT_LANGUAGE, Language, isLanguage, isRTLLanguage } from '@/i18n/languages';
import { StorageKeys, storage } from '@/utils/storage';

interface LanguageState {
  language: Language;
  isRTL: boolean;
  /** True once the saved language has been read from storage. */
  hydrated: boolean;
  /** Changes the language locally and persists it. See i18n/changeLanguage for the full flow. */
  setLanguage: (language: Language) => void;
  hydrate: () => Promise<Language>;
}

export const useLanguageStore = create<LanguageState>((set, get) => ({
  language: DEFAULT_LANGUAGE,
  isRTL: isRTLLanguage(DEFAULT_LANGUAGE),
  hydrated: false,

  setLanguage: language => {
    if (language === get().language) {
      return;
    }
    set({ language, isRTL: isRTLLanguage(language) });
    storage.setString(StorageKeys.language, language);
  },

  hydrate: async () => {
    const saved = await storage.getString(StorageKeys.language);
    const language = isLanguage(saved) ? saved : DEFAULT_LANGUAGE;
    set({ language, isRTL: isRTLLanguage(language), hydrated: true });
    return language;
  },
}));

/** Non-hook access for interceptors and services. */
export const getLanguage = () => useLanguageStore.getState().language;
