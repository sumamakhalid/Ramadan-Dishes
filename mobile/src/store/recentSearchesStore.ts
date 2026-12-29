import { create } from 'zustand';
import { StorageKeys, storage } from '@/utils/storage';

const MAX = 8;

interface RecentSearchesState {
  items: string[];
  hydrate: () => Promise<void>;
  add: (query: string) => void;
  remove: (query: string) => void;
  clear: () => void;
}

/** Last 8 searches, newest first, saved on the device. */
export const useRecentSearchesStore = create<RecentSearchesState>((set, get) => ({
  items: [],
  hydrate: async () => {
    const saved = await storage.getJSON<string[]>(StorageKeys.recentSearches);
    set({ items: Array.isArray(saved) ? saved.slice(0, MAX) : [] });
  },
  add: query => {
    const q = query.trim();
    if (q.length < 2) {
      return;
    }
    const items = [q, ...get().items.filter(i => i.toLowerCase() !== q.toLowerCase())].slice(0, MAX);
    set({ items });
    storage.setJSON(StorageKeys.recentSearches, items);
  },
  remove: query => {
    const items = get().items.filter(i => i !== query);
    set({ items });
    storage.setJSON(StorageKeys.recentSearches, items);
  },
  clear: () => {
    set({ items: [] });
    storage.remove(StorageKeys.recentSearches);
  },
}));
