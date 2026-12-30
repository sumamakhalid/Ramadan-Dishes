import { create } from 'zustand';
import type { SuggestionHistory } from '@/utils/ramadan';
import { StorageKeys, storage } from '@/utils/storage';

interface SuggestionHistoryState {
  shownAt: SuggestionHistory;
  hydrate: () => Promise<void>;
  remember: (dishId: number) => void;
}

/** Which dishes "Suggest a dish" has shown and when. Kept on this phone only. */
export const useSuggestionHistoryStore = create<SuggestionHistoryState>((set, get) => ({
  shownAt: {},

  hydrate: async () => {
    set({ shownAt: (await storage.getJSON<SuggestionHistory>(StorageKeys.suggestionHistory)) ?? {} });
  },

  remember: dishId => {
    const shownAt = { ...get().shownAt, [dishId]: Date.now() };
    set({ shownAt });
    storage.setJSON(StorageKeys.suggestionHistory, shownAt);
  },
}));
