import { create } from 'zustand';

/** Shows the "log in to save favorites" sheet (rendered once by <LoginPromptSheet/>). */
export const useLoginPromptStore = create<{ visible: boolean; open: () => void; close: () => void }>(set => ({
  visible: false,
  open: () => set({ visible: true }),
  close: () => set({ visible: false }),
}));
