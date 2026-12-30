import type { CatalogueDish } from '../src/types/api';
import { filterDishes, fromCuisines, pickedCuisines, pickRandom } from '../src/utils/dishFilters';
import { countMeals } from '../src/utils/interests';

const dish = (id: number, cuisine: string, change: Partial<CatalogueDish> = {}) =>
  ({
    id,
    cuisine,
    is_vegetarian: false,
    total_time: 60,
    categories: ['dinner'],
    foods: [],
    ...change,
  } as CatalogueDish);

const DISHES = [
  dish(1, 'pakistani'),
  dish(2, 'italian', { is_vegetarian: true }),
  dish(3, 'italian', { categories: ['lunch'], total_time: 20 }),
  dish(4, 'thai'),
];
const ids = (dishes: CatalogueDish[]) => dishes.map(({ id }) => id);

it('finds dishes by category or by kind of food', () => {
  const tea = dish(5, 'pakistani', { categories: ['breakfast'], foods: ['drinks'] });
  expect(ids(filterDishes([...DISHES, tea], {}, 'drinks'))).toEqual([5]);
  expect(ids(filterDishes([...DISHES, tea], {}, 'breakfast'))).toEqual([5]);
});

describe('only the countries someone picked', () => {
  it('reads them from the interests', () => {
    expect(pickedCuisines(['meal:dinner', 'cuisine:italian', 'cuisine:thai'])).toEqual(['italian', 'thai']);
  });

  it('leaves out the others, and shows everything when none were picked', () => {
    expect(ids(fromCuisines(DISHES, ['italian', 'thai']))).toEqual([2, 3, 4]);
    expect(ids(fromCuisines(DISHES, []))).toEqual([1, 2, 3, 4]);
  });

  it('works together with the other filters', () => {
    expect(ids(filterDishes(DISHES, { cuisines: ['italian'] }, 'dinner'))).toEqual([2]);
    expect(ids(filterDishes(DISHES, { cuisines: ['italian'], maxTime: 30 }))).toEqual([3]);
    expect(ids(filterDishes(DISHES, { cuisines: ['thai'], vegetarian: true }))).toEqual([]);
  });

  it('counts only those dishes per meal and drops empty meals', () => {
    const meals = [{ slug: 'breakfast' }, { slug: 'lunch' }, { slug: 'dinner' }];
    expect(countMeals(meals, fromCuisines(DISHES, ['italian']))).toEqual([
      { slug: 'lunch', dish_count: 1 },
      { slug: 'dinner', dish_count: 1 },
    ]);
  });
});

describe('a random dish', () => {
  it('avoids what was shown recently, and never repeats the last one if it can', () => {
    expect(pickRandom(DISHES, [1, 2, 3])?.id).toBe(4);
    for (let i = 0; i < 20; i++) {
      expect(pickRandom(DISHES.slice(0, 2), [1, 2])?.id).toBe(1);
    }
    expect(pickRandom(DISHES.slice(0, 1), [1])?.id).toBe(1);
    expect(pickRandom([], [])).toBeUndefined();
  });
});
