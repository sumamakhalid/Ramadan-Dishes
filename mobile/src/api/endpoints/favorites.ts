import { request, requestPage } from '../client';
import type { DishListItem, FavoriteToggleResult } from '@/types/api';

export const getFavorites = (page = 1) =>
  requestPage<DishListItem>({ method: 'GET', url: '/favorites', params: { page } });

export const getFavoriteIds = () => request<number[]>({ method: 'GET', url: '/favorites/ids' });

export const addFavorite = (dishId: number) =>
  request<FavoriteToggleResult>({ method: 'POST', url: `/favorites/${dishId}` });

export const removeFavorite = (dishId: number) =>
  request<FavoriteToggleResult>({ method: 'DELETE', url: `/favorites/${dishId}` });
