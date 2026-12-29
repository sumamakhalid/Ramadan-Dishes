import { formatAmount, scaleQuantity } from '../src/utils/quantity';

describe('scaleQuantity', () => {
  it.each([
    ['2 cups', 2, '4 cups'],
    ['1/2 cup', 2, '1 cup'],
    ['1½ tsp', 2, '3 tsp'],
    ['1.5 litre', 2, '3 litre'],
    ['½', 0.5, '¼'],
    ['3 (boiled)', 0.5, '1½ (boiled)'],
    ['about 3/4 cup', 2, 'about 1½ cup'],
    ['500 g', 1.5, '750 g'],
    ['1 kg', 0.25, '¼ kg'],
    ['2 1/2 cups', 2, '5 cups'],
  ])('%s × %s → %s', (input, factor, expected) => {
    expect(scaleQuantity(input, factor)).toBe(expected);
  });

  it.each(['to taste', 'a pinch'])('leaves %s unchanged', input => {
    expect(scaleQuantity(input, 2)).toBe(input);
  });

  it('does nothing at factor 1 or for empty values', () => {
    expect(scaleQuantity('1/3 cup', 1)).toBe('1/3 cup');
    expect(scaleQuantity(null, 2)).toBeNull();
  });
});

describe('formatAmount', () => {
  it('uses friendly fractions', () => {
    expect(formatAmount(0.33)).toBe('⅓');
    expect(formatAmount(2.66)).toBe('2⅔');
    expect(formatAmount(12.4)).toBe('12');
  });
});
