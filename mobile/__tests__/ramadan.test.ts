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

import { useSuggestionHistoryStore } from '../src/store/suggestionHistoryStore';
import type { DishListItem } from '../src/types/api';
import { dishOfTheDay, mealForTime, ofIftarType, pickSuggestion, mealFood } from '../src/utils/ramadan';

const DAY = 24 * 60 * 60 * 1000;
const at = (hour: number, minute = 0, day = 10) => new Date(2027, 1, day, hour, minute);
const dishes = [1, 2, 3].map(id => ({ id }));

it('opens on Sehri before 6 am and on Iftar after that', () => {
  expect(mealForTime(at(0))).toBe('sehri');
  expect(mealForTime(at(5, 59))).toBe('sehri');
  expect(mealForTime(at(6))).toBe('iftar');
  expect(mealForTime(at(23, 59))).toBe('iftar');
});

it('keeps one dish all day and has another the next day', () => {
  expect(dishOfTheDay(dishes, at(0, 1))).toBe(dishOfTheDay(dishes, at(23, 59)));
  expect(dishOfTheDay(dishes, at(12, 0, 11))).not.toBe(dishOfTheDay(dishes, at(12)));
  expect(dishOfTheDay([], at(12))).toBeUndefined();
});

it('filters iftar dishes by type', () => {
  const iftar = [
    { id: 1, iftar_type: 'snack' },
    { id: 2, iftar_type: 'drink' },
  ] as DishListItem[];
  expect(ofIftarType(iftar, 'drink').map(({ id }) => id)).toEqual([2]);
  expect(ofIftarType(iftar)).toHaveLength(2);
});

it('keeps sweet dishes and drinks out of sehri and iftar', () => {
  const iftar = [
    { id: 1, iftar_type: 'sweet' },
    { id: 3, iftar_type: 'drink' },
    { id: 2, iftar_type: 'main' },
  ] as DishListItem[];
  expect(mealFood(iftar).map(({ id }) => id)).toEqual([2]);
});

describe('suggestions', () => {
  const now = at(12).getTime();

  it('do not repeat a dish from the last 7 days', () => {
    const shownAt = { 1: now - 6.9 * DAY, 2: now - 1 };
    for (let i = 0; i < 30; i++) {
      expect(pickSuggestion(dishes, shownAt, now)?.id).toBe(3);
    }
  });

  it('can show a dish again after 7 days', () => {
    expect(pickSuggestion(dishes, { 1: now - 7 * DAY, 2: now - 1, 3: now - 2 }, now)?.id).toBe(1);
  });

  it('go back to the oldest one when all were shown', () => {
    expect(pickSuggestion(dishes, { 1: now - 5, 2: now - 50, 3: now - 20 }, now)?.id).toBe(2);
    expect(pickSuggestion([], {}, now)).toBeUndefined();
  });

  it('are remembered after the app is closed', async () => {
    useSuggestionHistoryStore.getState().remember(2);
    useSuggestionHistoryStore.setState({ shownAt: {} });
    await useSuggestionHistoryStore.getState().hydrate();
    expect(useSuggestionHistoryStore.getState().shownAt[2]).toBeGreaterThan(0);
  });
});
