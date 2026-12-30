import { allAnswered } from '../src/utils/aboutYou';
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
import { isVegetarian, useAboutYouStore } from '../src/store/aboutYouStore';
import { cleanAboutYou, DIETS, FOODS, REGIONS } from '../src/utils/aboutYou';
import { nationalityOptions } from '../src/utils/nationalities';

const reopen = async () => {
  useAboutYouStore.setState({ answers: { foods: [] } });
  await useAboutYouStore.getState().hydrate();
  return useAboutYouStore.getState();
};

describe('about you', () => {
  it('is remembered', async () => {
    useAboutYouStore.getState().save({ foods: [] });
    await reopen();
    expect(isVegetarian()).toBeUndefined();

    const answers = { region: 'south-asia', nationality: 'PK', foods: ['rice', 'bbq'], diet: 'veg' as const };
    useAboutYouStore.getState().save(answers);
    expect((await reopen()).answers).toEqual(answers);
    expect(isVegetarian()).toBe(true);
  });

  it('ignores unknown or damaged saved answers', () => {
    expect(cleanAboutYou({ region: 'moon', nationality: 'ZZ', foods: ['rice', 'rice', 1], diet: 'x' })).toEqual({
      foods: ['rice'],
    });
    expect(cleanAboutYou('broken')).toEqual({ foods: [] });
  });

  it('has a label for every option and a flag for every nationality', () => {
    const labels = en.aboutYou;
    expect(Object.keys(labels.regions).sort()).toEqual(REGIONS.map(o => o.id).sort());
    expect(Object.keys(labels.foodOptions).sort()).toEqual(FOODS.map(o => o.id).sort());
    expect(Object.keys(labels.diets)).toEqual(DIETS.map(o => o.id));
    expect(nationalityOptions('en').find(o => o.id === 'PK')).toEqual({ id: 'PK', label: 'Pakistani', emoji: '🇵🇰' });
  });
});

it('needs an answer to every question the first time', () => {
  const answers = { region: 'south-asia', nationality: 'PK', diet: 'veg' as const, foods: ['rice'] };
  expect(allAnswered(answers)).toBe(true);
  expect(allAnswered({ ...answers, region: undefined })).toBe(false);
  expect(allAnswered({ ...answers, nationality: undefined })).toBe(false);
  expect(allAnswered({ ...answers, diet: undefined })).toBe(false);
  expect(allAnswered({ ...answers, foods: [] })).toBe(false);
});
