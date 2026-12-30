import type { DishListItem, IftarType, Meal } from '@/types/api';

/** The filters above the iftar list. Main dishes have none; they are under All. */
export const IFTAR_TYPES = ['snack'] as const satisfies readonly IftarType[];
export type IftarFilter = (typeof IFTAR_TYPES)[number];

const SEHRI_UNTIL_HOUR = 6;
const DAY_MS = 24 * 60 * 60 * 1000;
export const NO_REPEAT_MS = 7 * DAY_MS;

/** Sehri before 6 in the morning, iftar for the rest of the day. */
export const mealForTime = (now = new Date()): Meal => (now.getHours() < SEHRI_UNTIL_HOUR ? 'sehri' : 'iftar');

/** The same dish all day on the phone's calendar, then the next one in the list. */
export function dishOfTheDay<T>(dishes: T[], now = new Date()): T | undefined {
  const day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY_MS;
  return dishes[day % dishes.length];
}

/** Sweet dishes and drinks have their own cards in Explore, so sehri and iftar leave them out: lists, counts and suggestions. */
export const mealFood = (dishes: DishListItem[]) =>
  dishes.filter(dish => dish.iftar_type !== 'sweet' && dish.iftar_type !== 'drink');

export const ofIftarType = (dishes: DishListItem[], type?: IftarType) =>
  type ? dishes.filter(dish => dish.iftar_type === type) : dishes;

/** When each dish was last suggested, by dish id. */
export type SuggestionHistory = Record<string, number>;

/** A random dish that wasn't suggested in the last 7 days. If all of them were, the one from longest ago. */
export function pickSuggestion<T extends { id: number }>(
  dishes: T[],
  shownAt: SuggestionHistory,
  now = Date.now(),
): T | undefined {
  const fresh = dishes.filter(({ id }) => shownAt[id] === undefined || now - shownAt[id] >= NO_REPEAT_MS);
  if (fresh.length) {
    return fresh[Math.floor(Math.random() * fresh.length)];
  }
  return [...dishes].sort((a, b) => shownAt[a.id] - shownAt[b.id])[0];
}
