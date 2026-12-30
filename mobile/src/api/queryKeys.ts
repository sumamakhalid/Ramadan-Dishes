import { getLanguage } from '@/store/languageStore';
import type { Meal, RandomDishFilters } from '@/types/api';

/**
 * React Query keys, in one place so invalidation stays consistent. Content comes from the
 * server in one language, so its keys include it: each language has its own saved copy.
 */
export const queryKeys = {
  me: ['me'] as const,
  settings: ['settings'] as const,
  mealDishes: (meal: Meal) => ['mealDishes', getLanguage(), meal] as const,
  categories: () => ['categories', getLanguage()] as const,
  dish: (slug: string) => ['dish', getLanguage(), slug] as const,
  randomDish: (filters: RandomDishFilters, nonce: number) => ['randomDish', getLanguage(), filters, nonce] as const,
  catalogue: () => ['catalogue', getLanguage()] as const,
  popular: () => ['popular', getLanguage()] as const,
  search: (query: string) => ['search', getLanguage(), query] as const,
  ingredients: () => ['ingredients', getLanguage()] as const,
  match: (ingredientIds: number[], category?: string) =>
    ['match', getLanguage(), [...ingredientIds].sort((a, b) => a - b), category ?? null] as const,
  myDishes: () => ['myDishes', getLanguage()] as const,
  favorites: () => ['favorites', getLanguage()] as const,
  favoriteIds: ['favoriteIds'] as const,
};
