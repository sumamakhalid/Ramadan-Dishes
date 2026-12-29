import { create } from 'zustand';
import { cleanDetails, NO_DETAILS, PersonalDetails } from '@/utils/personalDetails';
import { storage } from '@/utils/storage';
import { answerKey } from './answerOwner';

interface PersonalDetailsState {
  details: PersonalDetails;
  hydrate: () => Promise<void>;
  save: (details: PersonalDetails) => void;
}

/**
 * Name, gender, date of birth, email and phone. Kept on this phone only: nothing here is
 * sent to the server. Name and email are only asked from guests (and then filled
 * in on the sign-up form); with an account they come from the account.
 */
export const usePersonalDetailsStore = create<PersonalDetailsState>(set => ({
  details: NO_DETAILS,
  hydrate: async () => {
    const saved = await storage.getJSON<unknown>(answerKey('personalDetails'));
    set({ details: cleanDetails(saved) });
  },
  save: value => {
    const details = cleanDetails(value);
    set({ details });
    storage.setJSON(answerKey('personalDetails'), details);
  },
}));
