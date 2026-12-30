import { request, requestPage } from '../client';
import type { Taste } from '@/utils/taste';
import type {
  AppSettings,
  CatalogueDish,
  Category,
  DishDetail,
  DishForMe,
  DishListItem,
  IngredientGroup,
  MatchResult,
  Meal,
  RandomDishFilters,
} from '@/types/api';

export const getCategories = () => request<Category[]>({ method: 'GET', url: '/categories' });

export const getDish = (slug: string) =>
  request<DishDetail>({ method: 'GET', url: `/dishes/${encodeURIComponent(slug)}` });

/** `exclude` is only used for guests; logged-in users get server-side no-repeat. */
export const getRandomDish = (filters: RandomDishFilters = {}, exclude: number[] = []) =>
  request<DishDetail>({
    method: 'GET',
    url: '/dishes/random',
    params: {
      category: filters.category || undefined,
      vegetarian: filters.vegetarian ? 1 : undefined,
      max_time: filters.maxTime || undefined,
      exclude: exclude.length ? exclude.join(',') : undefined,
    },
  });

export const getPopularDishes = () => request<DishListItem[]>({ method: 'GET', url: '/dishes/popular' });

/** Every dish, most viewed first. "For you" is picked from it on the phone. */
export const getCatalogue = () => request<CatalogueDish[]>({ method: 'GET', url: '/dishes/catalogue' });

/** Has the AI make one dish that is missing for these answers. Writing and drawing it takes a while. */
export const makeDishForMe = (taste: Taste) =>
  request<DishForMe>({ method: 'POST', url: '/dishes/for-me', data: taste, timeout: 110_000 });

export const getSettings = () => request<AppSettings>({ method: 'GET', url: '/settings' });

/** All dishes for sehri or iftar, page after page. */
export async function getMealDishes(meal: Meal): Promise<DishListItem[]> {
  const dishes: DishListItem[] = [];
  for (let page = 1, last = 1; page <= last; page++) {
    const { items, meta } = await requestPage<DishListItem>({
      method: 'GET',
      url: '/dishes',
      params: { meal, per_page: 100, page },
    });
    dishes.push(...items);
    last = meta.last_page;
  }
  return dishes;
}

export const searchDishes = (query: string, page = 1) =>
  requestPage<DishListItem>({ method: 'GET', url: '/dishes/search', params: { q: query, page } });

export const getIngredients = () => request<IngredientGroup[]>({ method: 'GET', url: '/ingredients' });

export const matchDishes = (ingredientIds: number[], category?: string) =>
  request<MatchResult>({
    method: 'POST',
    url: '/dishes/match',
    data: { ingredient_ids: ingredientIds, category: category || undefined },
  });
