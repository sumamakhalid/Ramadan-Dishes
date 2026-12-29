import { useCallback } from 'react';
import {
  InfiniteData,
  onlineManager,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { ApiError } from '@/api/errors';
import i18n from '@/i18n';
import { toast } from '@/store/toastStore';
import { favoritesApi } from '@/api/endpoints';
import { queryKeys } from '@/api/queryKeys';
import { useAuthStore } from '@/store/authStore';
import type { DishDetail, DishListItem, Paginated } from '@/types/api';

const useIsLoggedIn = () => useAuthStore(s => s.status === 'authenticated');

export function useFavorites() {
  const loggedIn = useIsLoggedIn();
  return useInfiniteQuery({
    queryKey: queryKeys.favorites(),
    queryFn: ({ pageParam }) => favoritesApi.getFavorites(pageParam),
    initialPageParam: 1,
    getNextPageParam: last => (last.meta.current_page < last.meta.last_page ? last.meta.current_page + 1 : undefined),
    enabled: loggedIn,
  });
}

/** All favorite dish IDs: the single source of truth for heart icons. */
export function useFavoriteIds() {
  const loggedIn = useIsLoggedIn();
  return useQuery({
    queryKey: queryKeys.favoriteIds,
    queryFn: favoritesApi.getFavoriteIds,
    enabled: loggedIn,
    select: ids => new Set(ids),
  });
}

export function useIsFavorite(dishId: number | undefined) {
  const { data } = useFavoriteIds();
  return dishId !== undefined && !!data?.has(dishId);
}

/**
 * Optimistic heart toggle: the icon flips immediately, and is rolled back if
 * the request fails. Lists are refreshed once the server confirms.
 */
export function useToggleFavorite() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ dishId, favorite }: { dishId: number; favorite: boolean }) => {
      if (!onlineManager.isOnline()) {
        return Promise.reject(new ApiError(i18n.t('offline.favoriteFailed'), { isNetworkError: true }));
      }
      return favorite ? favoritesApi.addFavorite(dishId) : favoritesApi.removeFavorite(dishId);
    },

    onMutate: async ({ dishId, favorite }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.favoriteIds });
      const previousIds = queryClient.getQueryData<number[]>(queryKeys.favoriteIds);

      queryClient.setQueryData<number[]>(queryKeys.favoriteIds, (ids = []) =>
        favorite ? [...new Set([...ids, dishId])] : ids.filter(id => id !== dishId),
      );
      // Removing: drop it from the favorites list straight away.
      const previousLists = queryClient.getQueriesData<InfiniteData<Paginated<DishListItem>>>({
        queryKey: ['favorites'],
      });
      if (!favorite) {
        queryClient.setQueriesData<InfiniteData<Paginated<DishListItem>>>({ queryKey: ['favorites'] }, data =>
          data
            ? {
                ...data,
                pages: data.pages.map(page => ({ ...page, items: page.items.filter(item => item.id !== dishId) })),
              }
            : data,
        );
      }

      // Keep any cached recipe detail in sync too.
      queryClient.setQueriesData<DishDetail>({ queryKey: ['dish'] }, dish =>
        dish && dish.id === dishId ? { ...dish, is_favorite: favorite } : dish,
      );

      return { previousIds, previousLists };
    },

    onError: (error, { dishId, favorite }, context) => {
      toast.error(
        error instanceof ApiError && error.isNetworkError ? i18n.t('offline.favoriteFailed') : (error as Error).message,
      );
      queryClient.setQueryData(queryKeys.favoriteIds, context?.previousIds);
      context?.previousLists.forEach(([key, data]) => queryClient.setQueryData(key, data));
      queryClient.setQueriesData<DishDetail>({ queryKey: ['dish'] }, dish =>
        dish && dish.id === dishId ? { ...dish, is_favorite: !favorite } : dish,
      );
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.favoriteIds });
    },
  });

  const toggle = useCallback(
    (dishId: number, currentlyFavorite: boolean) => mutation.mutate({ dishId, favorite: !currentlyFavorite }),
    [mutation],
  );

  return { ...mutation, toggle };
}
