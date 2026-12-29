import { create } from 'zustand';
import { pickedCuisines } from '@/utils/dishFilters';
import { cleanInterests } from '@/utils/interests';
import { storage } from '@/utils/storage';
import { answerKey, answersChanged } from './answerOwner';

interface InterestsState {
  interests: string[];
  hydrate: () => Promise<void>;
  save: (interests: string[]) => void;
  /** Saves on this phone only, for answers that came from the account. */
  adopt: (interests: unknown) => void;
}

/** What the user likes to cook. Kept on this phone and, for people who are logged in, in their account. */
export const useInterestsStore = create<InterestsState>((set, get) => ({
  interests: [],
  hydrate: async () => {
    const saved = await storage.getJSON<{ interests?: unknown }>(answerKey('interests'));
    set({ interests: cleanInterests(saved?.interests) });
  },
  save: value => {
    get().adopt(value);
    answersChanged();
  },
  adopt: value => {
    const interests = cleanInterests(value);
    set({ interests });
    storage.setJSON(answerKey('interests'), { interests });
  },
}));

/** Where dish lists start from; the user can still show all countries there. */
export function myCuisines(): string[] | undefined {
  const picked = pickedCuisines(useInterestsStore.getState().interests);
  return picked.length ? picked : undefined;
}
