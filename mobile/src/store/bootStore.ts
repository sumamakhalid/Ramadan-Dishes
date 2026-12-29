import { create } from 'zustand';
import { StorageKeys, storage } from '@/utils/storage';
import { useSetupStore } from './setupStore';

interface BootState {
  /** True once the JS splash has been visible for its minimum time. */
  splashDone: boolean;
  /** True once the user has finished or skipped the onboarding screens on this phone. */
  onboardingDone: boolean;
  hydrate: () => Promise<void>;
  finishSplash: () => void;
  finishOnboarding: () => void;
}

/** What the navigator needs to know to move on from the opening screens. */
export const useBootStore = create<BootState>(set => ({
  splashDone: false,
  onboardingDone: false,
  hydrate: async () => {
    set({ onboardingDone: (await storage.getString(StorageKeys.onboardingDone)) === '1' });
  },
  finishSplash: () => set({ splashDone: true }),
  finishOnboarding: () => {
    // First, so the login screen doesn't flash by before the questions.
    useSetupStore.getState().start();
    set({ onboardingDone: true });
    storage.setString(StorageKeys.onboardingDone, '1');
  },
}));
