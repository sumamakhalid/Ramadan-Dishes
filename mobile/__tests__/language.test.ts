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

import i18n from '../src/i18n';
import { queryKeys } from '../src/api/queryKeys';
import { changeLanguage } from '../src/i18n/changeLanguage';
import en from '../src/i18n/locales/en.json';
import ur from '../src/i18n/locales/ur.json';
import { useLanguageStore } from '../src/store/languageStore';
import { mirrorStyle } from '../src/theme/mirror';
import { fontFor } from '../src/theme/typography';
import { nationalityOptions } from '../src/utils/nationalities';

type Texts = { [key: string]: string | Texts };

const flat = (texts: Texts, prefix = ''): [string, string][] =>
  Object.entries(texts).flatMap(([key, value]) =>
    typeof value === 'string' ? [[prefix + key, value] as [string, string]] : flat(value, `${prefix}${key}.`),
  );
const slots = (text: string) => (text.match(/{{\w+}}/g) ?? []).sort();

describe('texts', () => {
  const english = flat(en);
  const urdu = new Map(flat(ur));

  it('exist in both languages', () => {
    expect([...urdu.keys()].sort()).toEqual(english.map(([key]) => key).sort());
  });

  it('are really in Urdu, with the same names and numbers filled in', () => {
    // The app's own name and an example email address stay as they are.
    const latin = ['app.name', 'auth.emailPlaceholder'];
    english.forEach(([key, text]) => {
      expect([key, slots(urdu.get(key) ?? '')]).toEqual([key, slots(text)]);
      expect([key, latin.includes(key) || /[\u0600-\u06ff]/.test(urdu.get(key) ?? '')]).toEqual([key, true]);
    });
  });
});

it('changes everything at once and is remembered', async () => {
  const before = queryKeys.mealDishes('iftar');
  changeLanguage('ur');
  expect(i18n.t('ramadan.sehri')).toBe('سحری');
  expect(useLanguageStore.getState().isRTL).toBe(true);
  // Dishes saved in English must not show up in the Urdu app.
  expect(queryKeys.mealDishes('iftar')).not.toEqual(before);

  useLanguageStore.setState({ language: 'en', isRTL: false });
  expect(await useLanguageStore.getState().hydrate()).toBe('ur');
  changeLanguage('en');
});

it('mirrors styles for reading from right to left', () => {
  expect(
    mirrorStyle({ flexDirection: 'row', alignItems: 'flex-end', marginLeft: 4, right: -10, borderTopLeftRadius: 8 }),
  ).toEqual({
    flexDirection: 'row-reverse',
    alignItems: 'flex-end',
    marginRight: 4,
    left: -10,
    borderTopRightRadius: 8,
  });
  expect(mirrorStyle({ alignItems: 'flex-start', alignSelf: 'flex-end' })).toEqual({
    alignItems: 'flex-end',
    alignSelf: 'flex-start',
  });
});

it('gives Urdu letters lines that are tall enough', () => {
  [13, 16, 21, 32, 40].forEach(size => {
    const { fontSize, lineHeight, fontFamily } = fontFor(size, 'bold', 'ur');
    expect(fontFamily).toBe('NotoNastaliqUrdu-Bold');
    expect(lineHeight / fontSize).toBeGreaterThanOrEqual(2.45);
  });
});

it('has every nationality in both languages', () => {
  const ids = (language: 'en' | 'ur') =>
    nationalityOptions(language)
      .map(({ id }) => id)
      .sort();
  expect(ids('ur')).toEqual(ids('en'));
  expect(nationalityOptions('ur').every(({ label }) => /^[^A-Za-z]+$/.test(label))).toBe(true);
});
