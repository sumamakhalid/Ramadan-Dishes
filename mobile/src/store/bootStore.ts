import { create } from 'zustand';

interface BootState {
  /** True once the JS splash has been visible for its minimum time. */
  splashDone: boolean;
  finishSplash: () => void;
}

/** What the navigator needs to know to move on from the splash screen. */
export const useBootStore = create<BootState>(set => ({
  splashDone: false,
  finishSplash: () => set({ splashDone: true }),
}));
