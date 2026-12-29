import type { AboutYou } from './aboutYou';

/** The answers the server needs to make dishes. Name, nationality and contact details are never part of it. */
export interface Taste {
  cuisines: string[];
  foods: string[];
  styles: string[];
  vegetarian: boolean;
  region?: string;
}

/** Null until someone has picked a country. */
export function tasteFrom(interests: string[], about: AboutYou): Taste | null {
  const picked = (kind: string) =>
    interests.filter(id => id.startsWith(`${kind}:`)).map(id => id.slice(kind.length + 1));
  const cuisines = picked('cuisine');

  return cuisines.length
    ? {
        cuisines,
        foods: about.foods,
        styles: picked('style'),
        vegetarian: about.diet === 'veg',
        region: about.region,
      }
    : null;
}
