import { INGREDIENT_ALIASES, normalizeSearch } from '../src/utils/ingredientAliases';

const matches = (query: string, name: string, slug: string) =>
  [name, slug, ...(INGREDIENT_ALIASES[slug] ?? [])].some(text =>
    normalizeSearch(text).includes(normalizeSearch(query)),
  );

describe('ingredient search', () => {
  it('finds egg by its English and everyday Pakistani names', () => {
    expect(matches('egg', 'Egg', 'egg')).toBe(true);
    expect(matches('anday', 'Egg', 'egg')).toBe(true);
  });

  it('handles other everyday names', () => {
    expect(matches('aloo', 'Potato', 'potato')).toBe(true);
    expect(matches('Hari Mirch', 'Green Chili', 'green-chili')).toBe(true);
    expect(matches('pyaz', 'Tomato', 'tomato')).toBe(false);
  });
});
