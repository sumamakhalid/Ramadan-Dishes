import { allGroupsChosen } from '../src/utils/interests';
const mockSaved: Record<string, string> = {};
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: async (key: string) => mockSaved[key] ?? null,
    setItem: async (key: string, value: string) => {
      mockSaved[key] = value;
    },
  },
}));

import en from '../src/i18n/locales/en.json';
import { useInterestsStore } from '../src/store/interestsStore';
import { cleanInterests, INTEREST_GROUPS } from '../src/utils/interests';

const reopen = async () => {
  useInterestsStore.setState({ interests: [] });
  await useInterestsStore.getState().hydrate();
  return useInterestsStore.getState();
};

describe('interests', () => {
  it('are remembered', async () => {
    useInterestsStore.getState().save([]);
    expect(await reopen()).toMatchObject({ interests: [] });

    useInterestsStore.getState().save(['cuisine:italian', 'style:quick']);
    expect(await reopen()).toMatchObject({ interests: ['cuisine:italian', 'style:quick'] });
  });

  it('ignores unknown or damaged saved choices', () => {
    expect(cleanInterests(['style:mild', 'style:mild', 'meal:lunch', 5])).toEqual(['style:mild']);
    expect(cleanInterests('broken')).toEqual([]);
  });

  it('has a label for every choice', () => {
    for (const group of INTEREST_GROUPS) {
      expect(en.interests.groups).toHaveProperty(group.key);
      for (const option of group.options) {
        expect(Object.keys(en.interests.options)).toContain(option.id.split(':')[1]);
      }
    }
  });
});

it('needs a choice in every group the first time', () => {
  expect(allGroupsChosen([])).toBe(false);
  expect(allGroupsChosen(['cuisine:thai', 'cuisine:italian'])).toBe(false);
  expect(allGroupsChosen(['cuisine:thai', 'style:quick'])).toBe(true);
});
