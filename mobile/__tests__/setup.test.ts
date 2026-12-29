const mockSaved: Record<string, string> = {};
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: async (key: string) => mockSaved[key] ?? null,
    setItem: async (key: string, value: string) => {
      mockSaved[key] = value;
    },
    removeItem: async (key: string) => {
      delete mockSaved[key];
    },
  },
}));

const mockSend = jest.fn((_answers: SavedAnswers): Promise<null> => Promise.resolve(null));
jest.mock('../src/api/endpoints', () => ({ profileApi: { saveAnswers: (a: SavedAnswers) => mockSend(a) } }));

import { useAboutYouStore } from '../src/store/aboutYouStore';
import { continueAnswers, forgetAnswers, loadAnswers, sendAnswers, startAnswers } from '../src/store/answers';
import { useInterestsStore } from '../src/store/interestsStore';
import { usePersonalDetailsStore } from '../src/store/personalDetailsStore';
import { usePreparedStore } from '../src/store/preparedStore';
import { useSetupStore } from '../src/store/setupStore';
import type { CatalogueDish, SavedAnswers } from '../src/types/api';
import { recommendDishes } from '../src/utils/recommendations';
import { NO_DETAILS } from '../src/utils/personalDetails';

const step = () => useSetupStore.getState().step;
const interests = () => useInterestsStore.getState().interests;

beforeEach(async () => {
  Object.keys(mockSaved).forEach(key => delete mockSaved[key]);
  mockSend.mockClear();
  await loadAnswers(null);
});

/** Answers or skips every question that is asked now, and tells which ones they were. */
function goThrough() {
  const seen = [];
  while (step() && seen.length < 5) {
    seen.push(step());
    useSetupStore.getState().next();
  }
  return seen;
}

describe('questions after the intro screens', () => {
  beforeEach(() => useSetupStore.getState().start());

  it('are interests and about you, once', async () => {
    expect(goThrough()).toEqual(['interests', 'aboutYou']);
    await loadAnswers(null);
    expect(step()).toBeNull();
  });

  it('choose the same dishes for a guest, someone who signs up and someone who logs in', async () => {
    const dish = (name: string, cuisine: string, is_vegetarian: boolean) =>
      ({
        name,
        cuisine,
        is_vegetarian,
        foods: [],
        categories: [],
        total_time: 60,
        spice_level: 1,
      } as unknown as CatalogueDish);
    const dishes = [
      dish('Karahi', 'pakistani', false),
      dish('Bolognese', 'italian', false),
      dish('Pizza', 'italian', true),
    ];
    const forYou = () =>
      recommendDishes(dishes, interests(), useAboutYouStore.getState().answers).map(({ name }) => name);
    const answer = () => {
      useInterestsStore.getState().save(['cuisine:italian']);
      useAboutYouStore.getState().save({ foods: [], diet: 'veg' });
      goThrough();
    };

    answer();
    expect(forYou()).toEqual(['Pizza']);
    // A guest who closes the app and opens it again.
    await loadAnswers(null);
    expect(forYou()).toEqual(['Pizza']);

    await startAnswers(1);
    expect(forYou()).toEqual(['Pizza']);

    await loadAnswers(null);
    answer();
    await continueAnswers(2);
    expect(forYou()).toEqual(['Pizza']);
  });

  it('are not repeated after signing up, even if they were skipped', async () => {
    goThrough();
    await startAnswers(1);
    expect(goThrough()).toEqual(['details']);
  });

  it('move to the account someone logs in to', async () => {
    useInterestsStore.getState().save(['style:mild']);
    goThrough();
    await continueAnswers(1);
    expect(interests()).toEqual(['style:mild']);
    expect(step()).toBeNull();

    // The next person on this phone starts fresh, and is asked everything.
    await loadAnswers(null);
    expect(interests()).toEqual([]);
    await startAnswers(2);
    expect(goThrough()).toEqual(['interests', 'aboutYou', 'details']);
  });

  it('do not replace what an account already answered on this phone', async () => {
    goThrough();
    await startAnswers(1);
    useInterestsStore.getState().save(['style:spicy']);
    await loadAnswers(null);
    useInterestsStore.getState().save(['style:mild']);

    await continueAnswers(1);
    expect(interests()).toEqual(['style:spicy']);
  });
});

describe('questions after sign-up', () => {
  it('are not asked from guests or people who log in', async () => {
    expect(step()).toBeNull();
    await loadAnswers(1);
    expect(step()).toBeNull();
  });

  it('are all asked, in order, when nothing was asked before creating an account, then never again', async () => {
    await startAnswers(1);
    expect(goThrough()).toEqual(['interests', 'aboutYou', 'details']);

    await loadAnswers(1);
    expect(step()).toBeNull();
  });

  it('continue where they stopped when the app is closed halfway', async () => {
    await startAnswers(1);
    useSetupStore.getState().next();

    useSetupStore.setState({ step: null });
    await loadAnswers(1);
    expect(step()).toBe('aboutYou');
  });

  it('start from what was answered as a guest, which the guest then loses', async () => {
    useInterestsStore.getState().save(['style:mild']);
    usePersonalDetailsStore.getState().save({ ...NO_DETAILS, name: 'Test Cook', phone: '03000000000' });

    await startAnswers(1);
    expect(interests()).toEqual(['style:mild']);
    expect(usePersonalDetailsStore.getState().details).toEqual({ ...NO_DETAILS, phone: '03000000000' });

    await loadAnswers(null);
    expect(interests()).toEqual([]);
    expect(usePersonalDetailsStore.getState().details).toEqual(NO_DETAILS);
  });

  it('keeps the answers of people sharing a phone apart', async () => {
    await startAnswers(1);
    useAboutYouStore.getState().save({ foods: [], diet: 'veg' });

    await loadAnswers(2);
    expect(useAboutYouStore.getState().answers.diet).toBeUndefined();

    await loadAnswers(1);
    expect(useAboutYouStore.getState().answers.diet).toBe('veg');
    await forgetAnswers();
    await loadAnswers(1);
    expect(useAboutYouStore.getState().answers.diet).toBeUndefined();
  });
});

describe('answers in the account', () => {
  const account: SavedAnswers = {
    interests: ['cuisine:thai', 'style:quick'],
    foods: ['curry'],
    region: 'europe',
    nationality: 'PK',
    diet: 'veg',
  };

  it('come back on a new phone, without answering anything first', async () => {
    useSetupStore.getState().start();
    useSetupStore.getState().skipToLogin();
    await continueAnswers(1, account);

    expect(step()).toBeNull();
    expect(interests()).toEqual(account.interests);
    expect(useAboutYouStore.getState().answers).toEqual({
      foods: ['curry'],
      region: 'europe',
      nationality: 'PK',
      diet: 'veg',
    });
    // They came from the account, so there is nothing to send back.
    await sendAnswers();
    expect(mockSend).not.toHaveBeenCalled();
  });

  it('win over what was answered just before logging in', async () => {
    useInterestsStore.getState().save(['cuisine:italian']);
    await continueAnswers(1, account);
    expect(interests()).toEqual(account.interests);
  });

  it('are asked from someone who logs in and has none', async () => {
    useSetupStore.getState().start();
    useSetupStore.getState().skipToLogin();
    await continueAnswers(1, null);
    expect(step()).toBe('interests');
  });

  it('are sent once after signing up and after a change, but never for guests', async () => {
    useInterestsStore.getState().save(['cuisine:italian']);
    await sendAnswers();
    expect(mockSend).not.toHaveBeenCalled();

    await startAnswers(1, null);
    await sendAnswers();
    await sendAnswers();
    expect(mockSend).toHaveBeenCalledTimes(1);
    expect(mockSend.mock.calls[0][0]).toMatchObject({ interests: ['cuisine:italian'], foods: [] });

    useAboutYouStore.getState().save({ foods: ['rice'], diet: 'nonveg' });
    await sendAnswers();
    expect(mockSend.mock.calls[1][0]).toMatchObject({ foods: ['rice'], diet: 'nonveg' });
  });

  it('are sent later when that failed, and are not lost in between', async () => {
    await loadAnswers(1, account);
    mockSend.mockRejectedValueOnce(new Error('offline'));
    useInterestsStore.getState().save(['cuisine:mexican']);
    await sendAnswers();

    // The app opens again; the account still has the old answers.
    await loadAnswers(1, account);
    expect(interests()).toEqual(['cuisine:mexican']);
    await sendAnswers();
    expect(mockSend).toHaveBeenCalledTimes(2);

    await loadAnswers(1, account);
    expect(interests()).toEqual(account.interests);
  });

  it('are filled in once from a phone that answered before accounts kept them', async () => {
    mockSaved['rd.interests.1'] = JSON.stringify({ interests: ['cuisine:turkish'] });
    await loadAnswers(1, null);
    await sendAnswers();
    expect(mockSend.mock.calls[0][0]).toMatchObject({ interests: ['cuisine:turkish'] });
  });
});

it('remembers for which answers Home already waited, for each person on this phone', async () => {
  const preparedFor = () => usePreparedStore.getState().preparedFor;
  await loadAnswers(1);
  expect(preparedFor()).toBeNull();
  usePreparedStore.getState().finish('italian');

  await loadAnswers(2);
  expect(preparedFor()).toBeNull();
  await loadAnswers(1);
  expect(preparedFor()).toBe('italian');
});
