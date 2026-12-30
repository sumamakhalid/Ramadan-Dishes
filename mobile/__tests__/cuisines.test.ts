import { darkColors, lightColors } from '../src/theme/colors';
import en from '../src/i18n/locales/en.json';
import type { CatalogueDish } from '../src/types/api';
import { groupByCuisine } from '../src/utils/groupByCuisine';
import { cuisineColors, CUISINES } from '../src/utils/cuisines';
import { INTEREST_GROUPS } from '../src/utils/interests';

/** WCAG contrast ratio of two #rrggbb colours. */
function contrast(a: string, b: string): number {
  const [light, dark] = [a, b]
    .map(hex => {
      const [r, g, bl] = [1, 3, 5]
        .map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
        .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
    })
    .sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

it('has a flag, a colour and a name for every country people can choose', () => {
  INTEREST_GROUPS[0].options.forEach(option => {
    const cuisine = option.id.replace('cuisine:', '');
    expect(CUISINES[cuisine]?.flag).toBeTruthy();
    expect(en.interests.options).toHaveProperty(cuisine);
  });
});

it('keeps text readable on every country colour', () => {
  [...Object.keys(CUISINES), undefined].forEach(cuisine => {
    const { bg, fg } = cuisineColors(cuisine);
    expect(contrast(bg, fg)).toBeGreaterThanOrEqual(4.5);
  });
});

it.each([
  ['light', lightColors],
  ['dark', darkColors],
])('keeps text readable in %s mode', (_, c) => {
  [
    [c.text, c.background],
    [c.text, c.surfaceMuted],
    [c.textSecondary, c.surface],
    [c.muted, c.background],
    [c.muted, c.surface],
    [c.primary, c.background],
    [c.primary, c.surface],
    [c.error, c.errorLight],
    [c.success, c.successLight],
    [c.onPrimary, c.primary],
    [c.onInk, c.ink],
    [c.onError, c.error],
    [c.onNight, c.night],
    [c.onNight, c.nightSoft],
    [c.textSecondary, c.surfaceMuted],
    [c.onSun, c.sun],
    [c.onLime, c.lime],
    [c.onPink, c.pink],
    [c.onLilac, c.lilac],
    [c.onSky, c.sky],
    [c.onPeach, c.peach],
  ].forEach(([a, b]) => expect(contrast(a, b)).toBeGreaterThanOrEqual(4.5));
});

it('groups dishes by country, with the first photo it finds and no empty countries', () => {
  const dish = (cuisine: string, image_url: string | null) => ({ cuisine, image_url } as CatalogueDish);
  expect(
    groupByCuisine([dish('thai', null), dish('pakistani', 'a.jpg'), dish('thai', 'b.jpg'), dish('thai', 'c.jpg')]),
  ).toEqual([
    { cuisine: 'pakistani', count: 1, imageUrl: 'a.jpg' },
    { cuisine: 'thai', count: 3, imageUrl: 'b.jpg' },
  ]);

  // Someone who likes Thai food sees it first.
  const order = groupByCuisine([dish('pakistani', null), dish('thai', null)], ['cuisine:thai']);
  expect(order.map(group => group.cuisine)).toEqual(['thai', 'pakistani']);
});
