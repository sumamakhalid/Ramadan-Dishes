import { API_TIMEOUT_MS } from '@/config/env';
import { request } from '../client';
import type { DishListItem } from '@/types/api';

export const getMyDishes = () => request<DishListItem[]>({ method: 'GET', url: '/my-dishes' });

/** Takes longer than other requests, because the AI draws a picture. */
export const saveRecipe = (saveToken: string) =>
  request<DishListItem>({
    method: 'POST',
    url: '/my-dishes',
    data: { save_token: saveToken },
    timeout: Math.max(API_TIMEOUT_MS, 60_000),
  });

export const deleteMyDish = (dishId: number) => request<null>({ method: 'DELETE', url: `/my-dishes/${dishId}` });
