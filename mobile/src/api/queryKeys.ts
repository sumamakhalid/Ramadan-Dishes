import type { RandomDishFilters } from '@/types/api';

/** React Query keys, in one place so invalidation stays consistent. */
export const queryKeys = {
  me: ['me'] as const,
  categories: () => ['categories'] as const,
  dish: (slug: string) => ['dish', slug] as const,
  randomDish: (filters: RandomDishFilters, nonce: number) => ['randomDish', filters, nonce] as const,
  catalogue: () => ['catalogue'] as const,
  popular: () => ['popular'] as const,
  search: (query: string) => ['search', query] as const,
  ingredients: () => ['ingredients'] as const,
  match: (ingredientIds: number[], category?: string) =>
    ['match', [...ingredientIds].sort((a, b) => a - b), category ?? null] as const,
  myDishes: ['myDishes'] as const,
  favorites: () => ['favorites'] as const,
  favoriteIds: ['favoriteIds'] as const,
};
