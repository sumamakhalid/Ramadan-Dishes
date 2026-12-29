import { create } from 'zustand';
import { StorageKeys, storage } from '@/utils/storage';

interface Saved {
  ingredientIds: number[];
  category?: string;
}

interface KitchenState extends Saved {
  hydrated: boolean;
  hydrate: () => Promise<void>;
  toggle: (id: number) => void;
  remove: (id: number) => void;
  clear: () => void;
  setCategory: (slug?: string) => void;
}

const persist = (state: Saved) => storage.setJSON(StorageKeys.kitchen, state);

/** "What's in my kitchen?" selections, remembered across launches. */
export const useKitchenStore = create<KitchenState>((set, get) => ({
  ingredientIds: [],
  category: undefined,
  hydrated: false,

  hydrate: async () => {
    const saved = await storage.getJSON<Saved>(StorageKeys.kitchen);
    set({
      ingredientIds: Array.isArray(saved?.ingredientIds) ? saved!.ingredientIds : [],
      category: saved?.category,
      hydrated: true,
    });
  },

  toggle: id => {
    const ids = get().ingredientIds;
    const ingredientIds = ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id];
    set({ ingredientIds });
    persist({ ingredientIds, category: get().category });
  },

  remove: id => {
    const ingredientIds = get().ingredientIds.filter(x => x !== id);
    set({ ingredientIds });
    persist({ ingredientIds, category: get().category });
  },

  clear: () => {
    set({ ingredientIds: [] });
    persist({ ingredientIds: [], category: get().category });
  },

  setCategory: category => {
    set({ category });
    persist({ ingredientIds: get().ingredientIds, category });
  },
}));
