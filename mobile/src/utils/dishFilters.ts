import type { CatalogueDish, DishFilters } from '@/types/api';

/** The countries someone picked in their interests. */
export const pickedCuisines = (interests: string[]): string[] =>
  interests.filter(id => id.startsWith('cuisine:')).map(id => id.slice('cuisine:'.length));

/** Only dishes from these countries. No countries means no preference, so everything. */
export function fromCuisines<T extends { cuisine?: string | null }>(dishes: T[], cuisines: string[] = []): T[] {
  return cuisines.length ? dishes.filter(dish => !dish.cuisine || cuisines.includes(dish.cuisine)) : dishes;
}

/** `category` is a category's slug, or a kind of food such as "drinks". */
export function filterDishes<T extends CatalogueDish>(dishes: T[], filters: DishFilters, category?: string): T[] {
  return fromCuisines(dishes, filters.cuisines).filter(
    dish =>
      (!category || dish.categories.includes(category) || dish.foods.includes(category)) &&
      (!filters.vegetarian || dish.is_vegetarian) &&
      (!filters.maxTime || dish.total_time <= filters.maxTime),
  );
}

/** A random dish, avoiding the recently shown ones for as long as there are others. */
export function pickRandom<T extends { id: number }>(dishes: T[], recentIds: number[]): T | undefined {
  const fresh = dishes.filter(dish => !recentIds.includes(dish.id));
  const last = recentIds[recentIds.length - 1];
  const others = dishes.filter(dish => dish.id !== last);
  const pool = fresh.length ? fresh : others.length ? others : dishes;
  return pool[Math.floor(Math.random() * pool.length)];
}
