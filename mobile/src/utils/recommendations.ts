import type { CatalogueDish } from '@/types/api';
import type { AboutYou } from './aboutYou';
import { fromCuisines, pickedCuisines } from './dishFilters';

const LIMIT = 12;
const QUICK_MINUTES = 30;

/** Cuisines people from these countries probably know. Others fall back to their region. */
const NATIONAL_CUISINE: Record<string, string> = {
  PK: 'pakistani',
  IT: 'italian',
  CN: 'chinese',
  TW: 'chinese',
  TR: 'turkish',
  MX: 'mexican',
  JP: 'japanese',
  TH: 'thai',
  US: 'american',
  ...Object.fromEntries(
    ['SA', 'AE', 'QA', 'KW', 'BH', 'OM', 'YE', 'JO', 'LB', 'SY', 'PS', 'IQ', 'EG'].map(code => [
      code,
      'middle-eastern',
    ]),
  ),
};

const REGIONAL_CUISINES: Record<string, string[]> = {
  'south-asia': ['pakistani'],
  'middle-east': ['middle-eastern', 'turkish'],
  'central-asia': ['turkish'],
  'east-asia': ['chinese', 'japanese'],
  'southeast-asia': ['thai', 'chinese'],
  africa: ['middle-eastern'],
  europe: ['italian'],
  'north-america': ['american', 'mexican'],
  'latin-america': ['mexican'],
  oceania: ['american'],
};

/**
 * Picks dishes for someone from what they told the app, best match first.
 * Runs on the phone, so the answers never have to be sent anywhere. Name,
 * gender, age and contact details are not used: they say nothing about taste.
 *
 * Someone who picked countries only gets dishes from those.
 *
 * Expects dishes in order of popularity, which decides between equal matches.
 * Returns nothing when there are no answers to go by.
 */
export function recommendDishes<T extends CatalogueDish>(dishes: T[], interests: string[], about: AboutYou): T[] {
  const picked = (kind: string) =>
    interests.filter(id => id.startsWith(`${kind}:`)).map(id => id.slice(kind.length + 1));
  const cuisines = pickedCuisines(interests);
  const styles = picked('style');
  const national = about.nationality ? NATIONAL_CUISINE[about.nationality] : undefined;
  const regional = (about.region && REGIONAL_CUISINES[about.region]) || [];

  if (!interests.length && !about.foods.length && !about.region && !about.nationality && !about.diet) {
    return [];
  }

  const score = (dish: T) =>
    // What someone chose counts most; where they are from is only a hint.
    (cuisines.includes(dish.cuisine) ? 6 : 0) +
    (dish.foods.some(food => about.foods.includes(food)) ? 4 : 0) +
    (styles.includes('quick') && dish.total_time <= QUICK_MINUTES ? 2 : 0) +
    ((styles.includes('spicy') && dish.spice_level >= 2) || (styles.includes('mild') && dish.spice_level <= 1)
      ? 2
      : 0) +
    (national === dish.cuisine ? 1.5 : 0) +
    (regional.includes(dish.cuisine) ? 1 : 0);

  const pool = fromCuisines(dishes, cuisines)
    .filter(dish => about.diet !== 'veg' || dish.is_vegetarian)
    .map(dish => ({ dish, score: score(dish) }))
    // With only a diet to go by, every dish that fits it is a match.
    .filter(entry => entry.score > 0 || about.diet === 'veg');

  // Each dish from a cuisine makes the next one a little less likely, for variety.
  const result: T[] = [];
  const shown: Record<string, number> = {};
  while (pool.length && result.length < LIMIT) {
    let best = 0;
    let bestScore = -Infinity;
    pool.forEach((entry, index) => {
      const value = entry.score - (shown[entry.dish.cuisine] ?? 0);
      if (value > bestScore) {
        best = index;
        bestScore = value;
      }
    });
    const [{ dish }] = pool.splice(best, 1);
    shown[dish.cuisine] = (shown[dish.cuisine] ?? 0) + 1;
    result.push(dish);
  }
  return result;
}
