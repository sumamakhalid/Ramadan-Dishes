import { create } from 'zustand';
import { AboutYou, cleanAboutYou } from '@/utils/aboutYou';
import { storage } from '@/utils/storage';
import { answerKey, answersChanged } from './answerOwner';

interface AboutYouState {
  answers: AboutYou;
  hydrate: () => Promise<void>;
  save: (answers: AboutYou) => void;
  /** Saves on this phone only, for answers that came from the account. */
  adopt: (answers: unknown) => void;
}

/** Region, nationality, food categories and diet. Kept on this phone and, for people who are logged in, in their account. */
export const useAboutYouStore = create<AboutYouState>((set, get) => ({
  answers: { foods: [] },
  hydrate: async () => {
    const saved = await storage.getJSON<unknown>(answerKey('aboutYou'));
    set({ answers: cleanAboutYou(saved) });
  },
  save: value => {
    get().adopt(value);
    answersChanged();
  },
  adopt: value => {
    const answers = cleanAboutYou(value);
    set({ answers });
    storage.setJSON(answerKey('aboutYou'), answers);
  },
}));

/** Where dish lists start from; the user can still turn the filter off there. */
export const isVegetarian = () => useAboutYouStore.getState().answers.diet === 'veg' || undefined;
