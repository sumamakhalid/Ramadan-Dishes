import { create } from 'zustand';
import { storage } from '@/utils/storage';
import { answerKey } from './answerOwner';

interface PreparedState {
  /** The answers Home has already waited for, or null. */
  preparedFor: string | null;
  /** The loading screen is open; it covers the tab bar too. */
  preparing: boolean;
  hydrate: () => Promise<void>;
  setPreparing: (preparing: boolean) => void;
  finish: (tasteKey: string) => void;
}

/** Remembers for which answers dishes were made, so the loading screen shows once per set of answers. */
export const usePreparedStore = create<PreparedState>(set => ({
  preparedFor: null,
  preparing: false,
  hydrate: async () => set({ preparedFor: await storage.getString(answerKey('preparedFor')) }),
  setPreparing: preparing => set({ preparing }),
  finish: tasteKey => {
    set({ preparedFor: tasteKey });
    storage.setString(answerKey('preparedFor'), tasteKey);
  },
}));
