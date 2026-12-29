import type { ColorName } from '@/theme';

export interface Slide {
  /** Also the key of its texts: onboarding.<key>.title and .text. */
  key: 'welcome' | 'world' | 'assistant';
  /** Fills the whole page. */
  background: ColorName;
  /** Text on it. */
  text: ColorName;
}

/** What the app offers, in the order it is told. Texts are in en.json. */
export const SLIDES: Slide[] = [
  { key: 'welcome', background: 'lime', text: 'onLime' },
  { key: 'world', background: 'sky', text: 'onSky' },
  { key: 'assistant', background: 'pink', text: 'onPink' },
];
