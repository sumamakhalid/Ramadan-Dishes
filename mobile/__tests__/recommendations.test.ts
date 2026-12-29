import type { CatalogueDish } from '../src/types/api';
import { recommendDishes } from '../src/utils/recommendations';

const dish = (slug: string, change: Partial<CatalogueDish> = {}): CatalogueDish => ({
  id: slug.length,
  slug,
  name: slug,
  image_url: null,
  total_time: 60,
  difficulty: 'easy',
  spice_level: 1,
  is_vegetarian: false,
  cuisine: 'pakistani',
  foods: [],
  categories: ['dinner'],
  ...change,
});

const DISHES = [
  dish('nihari', { foods: ['curry'], spice_level: 3 }),
  dish('daal', { foods: ['curry'], is_vegetarian: true, categories: ['lunch'] }),
  dish('biryani', { foods: ['rice'], spice_level: 2 }),
  dish('pizza', { cuisine: 'italian', foods: ['bread'], is_vegetarian: true }),
  dish('bolognese', { cuisine: 'italian', foods: ['pasta'] }),
  dish('pad-thai', { cuisine: 'thai', foods: ['pasta'], total_time: 25 }),
  dish('kabsa', { cuisine: 'middle-eastern', foods: ['rice'] }),
];

const pick = (interests: string[], about = {}) =>
  recommendDishes(DISHES, interests, { foods: [], ...about }).map(d => d.slug);

describe('dishes for you', () => {
  it('shows nothing to people who answered nothing', () => {
    expect(pick([])).toEqual([]);
  });

  it('starts with the chosen country, and with the favourite food within it', () => {
    expect(pick(['cuisine:italian'], { foods: ['pasta'] }).slice(0, 2)).toEqual(['bolognese', 'pizza']);
  });

  it('leaves out countries that were not chosen, even if everything else fits', () => {
    expect(pick(['cuisine:italian', 'style:spicy'], { foods: ['curry'], nationality: 'PK' })).toEqual([
      'pizza',
      'bolognese',
    ]);
  });

  it('mixes the countries someone chose', () => {
    expect(pick(['cuisine:pakistani', 'cuisine:italian']).slice(0, 4)).toEqual([
      'nihari',
      'pizza',
      'daal',
      'bolognese',
    ]);
  });

  it('never shows meat to vegetarians, whatever else they chose', () => {
    expect(pick([], { diet: 'veg' })).toEqual(['daal', 'pizza']);
    expect(pick(['cuisine:italian'], { foods: ['rice'], diet: 'veg' })).toEqual(['pizza']);
  });

  it('uses styles', () => {
    expect(pick(['style:quick'])).toEqual(['pad-thai']);
    expect(pick(['style:spicy'])).toEqual(['nihari', 'biryani']);
  });

  it('falls back to nationality and region', () => {
    expect(pick([], { nationality: 'SA' })).toEqual(['kabsa']);
    expect(pick([], { region: 'europe' })).toEqual(['pizza', 'bolognese']);
  });
});
