import { profileApi } from '@/api/endpoints';
import type { SavedAnswers } from '@/types/api';
import { NO_DETAILS } from '@/utils/personalDetails';
import { storage } from '@/utils/storage';
import { useAboutYouStore } from './aboutYouStore';
import { answerKey, answersChanged, changeCount, isGuestOwner, setAnswerOwner } from './answerOwner';
import { useInterestsStore } from './interestsStore';
import { usePersonalDetailsStore } from './personalDetailsStore';
import { usePreparedStore } from './preparedStore';
import { useSetupStore, wasAsked } from './setupStore';

const hasAnswers = () => {
  const { foods, region, nationality, diet } = useAboutYouStore.getState().answers;
  return useInterestsStore.getState().interests.length > 0 || foods.length > 0 || !!(region || nationality || diet);
};

/**
 * Switches to the answers of this account, or of the guest (null). What the
 * account has wins over what is on this phone, unless that is newer.
 */
export async function loadAnswers(userId: number | null, fromAccount?: SavedAnswers | null) {
  setAnswerOwner(userId);
  await Promise.all([
    useInterestsStore.getState().hydrate(),
    useAboutYouStore.getState().hydrate(),
    usePersonalDetailsStore.getState().hydrate(),
    useSetupStore.getState().hydrate(),
    usePreparedStore.getState().hydrate(),
  ]);

  if (userId === null || fromAccount === undefined || (await storage.getString(answerKey('answersUnsent')))) {
    return;
  }
  if (fromAccount) {
    useInterestsStore.getState().adopt(fromAccount.interests);
    useAboutYouStore.getState().adopt(fromAccount);
  } else if (hasAnswers()) {
    // Answered before accounts could keep answers.
    answersChanged();
  }
}

let sending = Promise.resolve();

/** Sends new answers to the account, one after the other. When offline, they go the next time the app opens. */
export function sendAnswers(): Promise<void> {
  sending = sending.then(async () => {
    const key = answerKey('answersUnsent');
    if (isGuestOwner() || !(await storage.getString(key)) || key !== answerKey('answersUnsent')) {
      return;
    }
    const count = changeCount();
    try {
      await profileApi.saveAnswers({
        interests: useInterestsStore.getState().interests,
        ...useAboutYouStore.getState().answers,
      });
    } catch {
      return;
    }
    if (count === changeCount()) {
      await storage.remove(key);
    }
  });
  return sending;
}

/** Forgets the current owner's answers on this phone. */
export async function forgetAnswers() {
  const keys = (['interests', 'aboutYou', 'personalDetails', 'setupStep', 'answersUnsent', 'preparedFor'] as const).map(
    answerKey,
  );
  await Promise.all(keys.map(storage.remove));
}

/** What was answered before there was an account. Name and email now come from the account itself. */
function guestAnswers() {
  return {
    interests: useInterestsStore.getState().interests,
    aboutYou: useAboutYouStore.getState().answers,
    details: { ...usePersonalDetailsStore.getState().details, name: NO_DETAILS.name, email: NO_DETAILS.email },
  };
}

function saveAnswers({ interests, aboutYou, details }: ReturnType<typeof guestAnswers>) {
  useInterestsStore.getState().save(interests);
  useAboutYouStore.getState().save(aboutYou);
  usePersonalDetailsStore.getState().save(details);
}

/** For a new account: takes over the answers given before it, then asks what hasn't been asked yet. */
export async function startAnswers(userId: number, fromAccount?: SavedAnswers | null) {
  const guest = isGuestOwner() ? guestAnswers() : null;
  const asked = guest !== null && (await wasAsked());
  if (guest) {
    await forgetAnswers();
  }

  await loadAnswers(userId, fromAccount);
  if (guest) {
    saveAnswers(guest);
  }
  useSetupStore.getState().start(asked ? 'details' : 'interests');
}

/**
 * For logging in: uses the answers of this account. If it has none, it takes over
 * the ones given before logging in, and if there are none either, asks the questions.
 */
export async function continueAnswers(userId: number, fromAccount?: SavedAnswers | null) {
  const guest = isGuestOwner() ? guestAnswers() : null;
  const guestHasAnswers = guest !== null && hasAnswers();
  const guestWasAsked = guest !== null && (await wasAsked());
  await loadAnswers(userId, fromAccount);

  if (hasAnswers() || (await wasAsked())) {
    return;
  }
  if (guest && guestHasAnswers) {
    saveAnswers(guest);
    // They belong to this account now, so the next person on this phone starts fresh.
    await loadAnswers(null);
    await forgetAnswers();
    await loadAnswers(userId);
  } else if (!guestWasAsked && !useSetupStore.getState().step) {
    useSetupStore.getState().start();
  }
}
