import { create } from 'zustand';
import { storage } from '@/utils/storage';
import { answerKey, isGuestOwner } from './answerOwner';

/**
 * Questions, in order, for someone who has an account. The app itself opens without asking anything.
 */
const STEPS = ['interests', 'aboutYou', 'details'] as const;
export type SetupStep = (typeof STEPS)[number];

/** Saved instead of a step once everything has been asked, also if it was skipped. */
const DONE = 'done';

interface SetupState {
  /** The question to show now, or null when there is nothing (left) to ask. */
  step: SetupStep | null;
  hydrate: () => Promise<void>;
  start: (from?: SetupStep) => void;
  next: () => void;
}

/** Saved after every step, so closing the app halfway continues where it stopped. */
export const useSetupStore = create<SetupState>((set, get) => {
  const go = (step: SetupStep | null) => {
    set({ step });
    storage.setString(answerKey('setupStep'), step ?? DONE);
  };

  return {
    step: null,
    hydrate: async () => {
      const saved = await storage.getString(answerKey('setupStep'));
      set({ step: STEPS.find(step => step === saved) ?? null });
    },
    start: (from = STEPS[0]) => go(from),
    next: () => {
      const { step } = get();
      const following = step ? STEPS[STEPS.indexOf(step) + 1] ?? null : null;
      go(following === 'details' && isGuestOwner() ? null : following);
    },
  };
});

/** Whether the current owner has been through the questions. */
export const wasAsked = async () => (await storage.getString(answerKey('setupStep'))) === DONE;
