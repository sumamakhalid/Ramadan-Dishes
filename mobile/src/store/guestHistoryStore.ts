import { create } from 'zustand';
import { StorageKeys, storage } from '@/utils/storage';

/**
 * Guests have no server-side history, so the app remembers the last random
 * dishes it showed and sends them as `exclude` to /dishes/random.
 */
const MAX_IDS = 10;

interface GuestHistoryState {
  recentDishIds: number[];
  hydrate: () => Promise<void>;
  remember: (dishId: number) => void;
  clear: () => void;
}

export const useGuestHistoryStore = create<GuestHistoryState>((set, get) => ({
  recentDishIds: [],

  hydrate: async () => {
    const ids = await storage.getJSON<number[]>(StorageKeys.guestRecentDishIds);
    set({ recentDishIds: Array.isArray(ids) ? ids.slice(-MAX_IDS) : [] });
  },

  remember: dishId => {
    const ids = [...get().recentDishIds.filter(id => id !== dishId), dishId].slice(-MAX_IDS);
    set({ recentDishIds: ids });
    storage.setJSON(StorageKeys.guestRecentDishIds, ids);
  },

  clear: () => {
    set({ recentDishIds: [] });
    storage.remove(StorageKeys.guestRecentDishIds);
  },
}));
