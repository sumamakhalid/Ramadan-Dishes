import type { CatalogueDish } from '@/types/api';
import { CUISINES } from './cuisines';

export interface CuisineGroup {
  cuisine: string;
  count: number;
  imageUrl: string | null;
}

/**
 * Countries that have dishes: the ones someone picked in their interests first, then the app's own order,
 * each with a photo of its most popular dish that has one.
 */
export function groupByCuisine(dishes: CatalogueDish[], interests: string[] = []): CuisineGroup[] {
  const picked = (cuisine: string) => interests.includes(`cuisine:${cuisine}`);
  const all = Object.keys(CUISINES);
  return [...all.filter(picked), ...all.filter(cuisine => !picked(cuisine))]
    .map(cuisine => {
      const own = dishes.filter(dish => dish.cuisine === cuisine);
      return { cuisine, count: own.length, imageUrl: own.find(dish => dish.image_url)?.image_url ?? null };
    })
    .filter(group => group.count > 0);
}
