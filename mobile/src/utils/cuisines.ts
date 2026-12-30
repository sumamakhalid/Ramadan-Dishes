import type { ColorBlock } from '@/theme/colors';

export interface Cuisine extends ColorBlock {
  flag: string;
}

/**
 * Every country in the app has its own colour (Pakistan has the logo's navy and gold), used wherever its dishes appear.
 * Text on each one has a contrast of at least 4.5:1.
 * The Middle East is many countries, so it gets a globe instead of one flag.
 */
export const CUISINES: Record<string, Cuisine> = {
  pakistani: { flag: '🇵🇰', bg: '#17306B', fg: '#F6E3BB' },
  italian: { flag: '🇮🇹', bg: '#C8322B', fg: '#FFFFFF' },
  chinese: { flag: '🇨🇳', bg: '#8C1C54', fg: '#FFFFFF' },
  turkish: { flag: '🇹🇷', bg: '#0A6F96', fg: '#FFFFFF' },
  'middle-eastern': { flag: '🌍', bg: '#6B3FA0', fg: '#FFFFFF' },
  mexican: { flag: '🇲🇽', bg: '#F7B32B', fg: '#3A2300' },
  japanese: { flag: '🇯🇵', bg: '#2B3A8C', fg: '#FFFFFF' },
  thai: { flag: '🇹🇭', bg: '#0E7C66', fg: '#FFFFFF' },
  american: { flag: '🇺🇸', bg: '#B9DCFF', fg: '#0B2A4A' },
};

/** For a dish without a country, or one this version doesn't know. */
const OTHER: ColorBlock = { bg: '#3A4668', fg: '#FFFFFF' };

export const cuisineColors = (cuisine?: string | null): ColorBlock => (cuisine && CUISINES[cuisine]) || OTHER;
