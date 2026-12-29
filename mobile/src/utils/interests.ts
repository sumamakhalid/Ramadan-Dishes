/**
 * What people can say they like. The ids are saved on the phone, so don't
 * rename them. Labels are in en.json under interests.options.
 */
export const INTEREST_GROUPS = [
  {
    key: 'cuisines',
    options: [
      { id: 'cuisine:pakistani', emoji: '🍛' },
      { id: 'cuisine:italian', emoji: '🍝' },
      { id: 'cuisine:chinese', emoji: '🥡' },
      { id: 'cuisine:turkish', emoji: '🥙' },
      { id: 'cuisine:middle-eastern', emoji: '🧆' },
      { id: 'cuisine:mexican', emoji: '🌮' },
      { id: 'cuisine:japanese', emoji: '🍣' },
      { id: 'cuisine:thai', emoji: '🍜' },
      { id: 'cuisine:american', emoji: '🍔' },
    ],
  },
  {
    key: 'styles',
    options: [
      { id: 'style:quick', emoji: '⏱️' },
      { id: 'style:spicy', emoji: '🌶️' },
      { id: 'style:mild', emoji: '😌' },
    ],
  },
] as const;

const KNOWN = new Set<string>(INTEREST_GROUPS.flatMap(group => group.options.map(option => option.id)));

/** Drops anything that is not an interest (old or damaged saved data) and repeats. */
export function cleanInterests(value: unknown): string[] {
  return Array.isArray(value) ? [...new Set(value.filter(id => KNOWN.has(id)))] : [];
}

/** Whether every group has at least one choice. */
export function allGroupsChosen(interests: string[]): boolean {
  return INTEREST_GROUPS.every(group => group.options.some(option => interests.includes(option.id)));
}

/** Meals with the number of these dishes in each, without the empty ones. */
export function countMeals<T extends { slug: string; dish_count?: number }>(
  meals: T[],
  dishes: { categories: string[] }[],
): T[] {
  return meals
    .map(meal => ({ ...meal, dish_count: dishes.filter(dish => dish.categories.includes(meal.slug)).length }))
    .filter(meal => meal.dish_count > 0);
}
