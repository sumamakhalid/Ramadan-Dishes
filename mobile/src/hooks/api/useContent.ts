import { useCallback, useMemo, useState } from 'react';
import { QueryClient, useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { contentApi } from '@/api/endpoints';
import { trackEvent } from '@/api/endpoints/events';
import { ApiError } from '@/api/errors';
import i18n from '@/i18n';
import { queryKeys } from '@/api/queryKeys';
import { useAuthStore } from '@/store/authStore';
import { useAboutYouStore } from '@/store/aboutYouStore';
import { useInterestsStore } from '@/store/interestsStore';
import { getLanguage } from '@/store/languageStore';
import { useGuestHistoryStore } from '@/store/guestHistoryStore';
import type { DishDetail, Meal, Paginated, RandomDishFilters } from '@/types/api';
import { filterDishes, fromCuisines, pickedCuisines, pickRandom } from '@/utils/dishFilters';
import { iftarFood } from '@/utils/ramadan';

/** next page param for Laravel-style pagination meta */
const nextPage = <T>(last: Paginated<T>) =>
  last.meta.current_page < last.meta.last_page ? last.meta.current_page + 1 : undefined;

export function useCategories() {
  return useQuery({ queryKey: queryKeys.categories(), queryFn: contentApi.getCategories });
}

export function useDish(slug: string | undefined) {
  return useQuery({
    queryKey: queryKeys.dish(slug ?? ''),
    queryFn: () => contentApi.getDish(slug as string),
    enabled: !!slug,
  });
}

export function usePopularDishes() {
  return useQuery({ queryKey: queryKeys.popular(), queryFn: contentApi.getPopularDishes });
}

export function useCatalogue() {
  return useQuery({
    queryKey: queryKeys.catalogue(),
    queryFn: contentApi.getCatalogue,
    staleTime: 30 * 60 * 1000,
  });
}

/** Popular dishes that fit someone's countries and diet; without those, simply the most popular ones. */
export function usePopularForMe() {
  const popular = usePopularDishes();
  const catalogue = useCatalogue();
  const interests = useInterestsStore(s => s.interests);
  const vegetarian = useAboutYouStore(s => s.answers.diet === 'veg');
  const cuisines = useMemo(() => pickedCuisines(interests), [interests]);
  const personal = vegetarian || cuisines.length > 0;

  // The catalogue is in order of popularity too, and has enough dishes left after filtering.
  const mine = useMemo(
    () => catalogue.data && filterDishes(catalogue.data, { vegetarian, cuisines }),
    [catalogue.data, vegetarian, cuisines],
  );
  const { isLoading, isError, isRefetching, error, refetch } = personal ? catalogue : popular;
  return { data: personal ? mine : popular.data, isLoading, isError, isRefetching, error, refetch };
}

/** Until the server has answered once, the Ramadan home is shown. */
export function useRamadanTabs(): boolean {
  const { data } = useQuery({ queryKey: queryKeys.settings, queryFn: contentApi.getSettings });
  return data?.ramadan_tabs ?? true;
}

export function useMealDishes(meal: Meal) {
  return useQuery({
    queryKey: queryKeys.mealDishes(meal),
    queryFn: () => contentApi.getMealDishes(meal),
    select: meal === 'iftar' ? iftarFood : undefined,
  });
}

export function useSearchDishes(query: string) {
  const q = query.trim();
  return useInfiniteQuery({
    queryKey: queryKeys.search(q),
    queryFn: ({ pageParam }) => {
      if (pageParam === 1) {
        trackEvent('search');
      }
      return contentApi.searchDishes(q, pageParam);
    },
    initialPageParam: 1,
    getNextPageParam: nextPage,
    enabled: q.length >= 2,
  });
}

export function useIngredients() {
  return useQuery({
    queryKey: queryKeys.ingredients(),
    queryFn: contentApi.getIngredients,
    staleTime: 30 * 60 * 1000,
  });
}

export function useMatchDishes(ingredientIds: number[], category?: string) {
  return useQuery({
    queryKey: queryKeys.match(ingredientIds, category),
    queryFn: () => {
      trackEvent('search');
      return contentApi.matchDishes(ingredientIds, category);
    },
    enabled: ingredientIds.length > 0,
  });
}

/**
 * A random dish that changes on every next() call.
 * Guests send their recently shown IDs; the server tracks logged-in users.
 * Each result is also cached as that dish's detail so "Cook this" opens instantly.
 */
export function useRandomDish(filters: RandomDishFilters = {}) {
  const queryClient = useQueryClient();
  const [nonce, setNonce] = useState(0);

  const query = useQuery({
    queryKey: queryKeys.randomDish(filters, nonce),
    queryFn: async (): Promise<DishDetail> => {
      const isGuest = useAuthStore.getState().status !== 'authenticated';
      const history = useGuestHistoryStore.getState();
      let dish: DishDetail;
      try {
        dish = filters.cuisines?.length
          ? await pickFromCountries(queryClient, filters)
          : await contentApi.getRandomDish(filters, isGuest ? history.recentDishIds : []);
      } catch (error) {
        // Offline: pick from recipes already in the cache instead of failing.
        const cached = error instanceof ApiError && error.isNetworkError ? pickCachedDish(queryClient, filters) : null;
        if (!cached) {
          throw error;
        }
        dish = cached;
      }

      // The server doesn't know what was picked on the phone.
      if (isGuest || filters.cuisines?.length) {
        history.remember(dish.id);
      }
      queryClient.setQueryData(queryKeys.dish(dish.slug), dish);
      return dish;
    },
    // Never silently swap the dish the user is looking at.
    staleTime: Infinity,
    gcTime: 5 * 60 * 1000,
    placeholderData: previous => previous,
  });

  const next = useCallback(() => setNonce(n => n + 1), []);

  return { ...query, next };
}

/** Picks on the phone, so the server never learns which countries someone likes. */
async function pickFromCountries(queryClient: QueryClient, filters: RandomDishFilters): Promise<DishDetail> {
  const all = await queryClient.ensureQueryData({
    queryKey: queryKeys.catalogue(),
    queryFn: contentApi.getCatalogue,
  });
  const pick = pickRandom(filterDishes(all, filters, filters.category), useGuestHistoryStore.getState().recentDishIds);
  if (!pick) {
    throw new ApiError(i18n.t('filters.noneFromCountries'), { status: 404 });
  }
  return contentApi.getDish(pick.slug);
}

let lastCachedPickId: number | null = null;

/** A random cached recipe that fits the filters, avoiding the last pick. */
function pickCachedDish(queryClient: QueryClient, filters: RandomDishFilters): DishDetail | null {
  const cached = queryClient
    .getQueriesData<DishDetail>({ queryKey: ['dish', getLanguage()] })
    .map(([, data]) => data)
    .filter((d): d is DishDetail => !!d && Array.isArray(d.categories))
    .filter(d => !filters.category || d.categories.some(c => c.slug === filters.category))
    .filter(d => !filters.vegetarian || d.is_vegetarian)
    .filter(d => !filters.maxTime || d.total_time <= filters.maxTime);
  const dishes = fromCuisines(cached, filters.cuisines);

  const pool = dishes.length > 1 ? dishes.filter(d => d.id !== lastCachedPickId) : dishes;
  if (!pool.length) {
    return null;
  }
  const pick = pool[Math.floor(Math.random() * pool.length)];
  lastCachedPickId = pick.id;
  return pick;
}
