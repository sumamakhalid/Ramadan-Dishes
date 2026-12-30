import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { myDishesApi } from '@/api/endpoints';
import { queryKeys } from '@/api/queryKeys';
import { useAuthStore } from '@/store/authStore';
import type { DishListItem } from '@/types/api';

/** Recipes this person saved from Ask the Chef. */
export function useMyDishes() {
  const loggedIn = useAuthStore(s => s.status === 'authenticated');
  return useQuery({ queryKey: queryKeys.myDishes(), queryFn: myDishesApi.getMyDishes, enabled: loggedIn });
}

/** They are favorites too, so both lists change. */
function useRefreshLists() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.myDishes() });
    queryClient.invalidateQueries({ queryKey: queryKeys.favorites() });
    queryClient.invalidateQueries({ queryKey: queryKeys.favoriteIds });
  };
}

export function useSaveRecipe() {
  const refresh = useRefreshLists();
  return useMutation({ mutationFn: myDishesApi.saveRecipe, onSuccess: refresh });
}

export function useDeleteMyDish() {
  const queryClient = useQueryClient();
  const refresh = useRefreshLists();
  return useMutation({
    mutationFn: myDishesApi.deleteMyDish,
    onSuccess: (_, dishId) => {
      queryClient.setQueryData<DishListItem[]>(queryKeys.myDishes(), old => old?.filter(({ id }) => id !== dishId));
      refresh();
    },
  });
}
