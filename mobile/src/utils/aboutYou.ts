import { nationalityOptions } from './nationalities';

/** The ids are saved on the phone, so don't rename them. Labels are in en.json under aboutYou. */
export const REGIONS = [
  { id: 'south-asia', emoji: '🌏' },
  { id: 'middle-east', emoji: '🌍' },
  { id: 'central-asia', emoji: '🌏' },
  { id: 'east-asia', emoji: '🌏' },
  { id: 'southeast-asia', emoji: '🌏' },
  { id: 'africa', emoji: '🌍' },
  { id: 'europe', emoji: '🌍' },
  { id: 'north-america', emoji: '🌎' },
  { id: 'latin-america', emoji: '🌎' },
  { id: 'oceania', emoji: '🌏' },
] as const;

export const FOODS = [
  { id: 'rice', emoji: '🍚' },
  { id: 'curry', emoji: '🍛' },
  { id: 'bbq', emoji: '🍢' },
  { id: 'pasta', emoji: '🍝' },
  { id: 'bread', emoji: '🍞' },
  { id: 'soup', emoji: '🍲' },
  { id: 'salad', emoji: '🥗' },
  { id: 'seafood', emoji: '🐟' },
  { id: 'fast-food', emoji: '🍔' },
  { id: 'dessert', emoji: '🍰' },
  { id: 'drinks', emoji: '🥤' },
] as const;

export const DIETS = [
  { id: 'veg', emoji: '🥬' },
  { id: 'nonveg', emoji: '🍖' },
] as const;

export type Diet = (typeof DIETS)[number]['id'];

export interface AboutYou {
  region?: string;
  /** Two-letter country code. */
  nationality?: string;
  foods: string[];
  diet?: Diet;
}

const has = (options: readonly { id: string }[], id: unknown) => options.some(option => option.id === id);

/** Keeps only answers the app knows, e.g. after old or damaged saved data. */
export function cleanAboutYou(value: unknown): AboutYou {
  const saved = (value && typeof value === 'object' ? value : {}) as Partial<AboutYou>;
  return {
    region: has(REGIONS, saved.region) ? saved.region : undefined,
    nationality: has(nationalityOptions, saved.nationality) ? saved.nationality : undefined,
    foods: Array.isArray(saved.foods) ? [...new Set(saved.foods.filter(id => has(FOODS, id)))] : [],
    diet: has(DIETS, saved.diet) ? saved.diet : undefined,
  };
}

/** Whether every question has an answer. */
export function allAnswered({ region, nationality, diet, foods }: AboutYou): boolean {
  return !!(region && nationality && diet) && foods.length > 0;
}
