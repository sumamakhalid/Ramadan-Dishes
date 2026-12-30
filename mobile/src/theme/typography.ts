import type { Language } from '@/i18n/languages';

export type FontWeight = 'regular' | 'medium' | 'semibold' | 'bold' | 'extrabold';

export type TextVariant =
  | 'display'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'title'
  | 'body'
  | 'bodySmall'
  | 'caption'
  | 'button'
  | 'label';

/** Font files are linked from src/assets/fonts; names are the PostScript names. */
export const fontFamilies: Record<Language, Record<FontWeight, string>> = {
  en: {
    regular: 'BricolageGrotesque-Regular',
    medium: 'BricolageGrotesque-Medium',
    semibold: 'BricolageGrotesque-SemiBold',
    bold: 'BricolageGrotesque-Bold',
    extrabold: 'BricolageGrotesque-ExtraBold',
  },
  // Nastaliq ships Regular and Bold only.
  ur: {
    regular: 'NotoNastaliqUrdu-Regular',
    medium: 'NotoNastaliqUrdu-Regular',
    semibold: 'NotoNastaliqUrdu-Bold',
    bold: 'NotoNastaliqUrdu-Bold',
    extrabold: 'NotoNastaliqUrdu-Bold',
  },
};

export const variants: Record<TextVariant, { size: number; weight: FontWeight }> = {
  display: { size: 40, weight: 'extrabold' },
  h1: { size: 32, weight: 'extrabold' },
  h2: { size: 25, weight: 'extrabold' },
  h3: { size: 21, weight: 'bold' },
  title: { size: 17, weight: 'bold' },
  body: { size: 16, weight: 'regular' },
  bodySmall: { size: 14, weight: 'regular' },
  caption: { size: 13, weight: 'medium' },
  button: { size: 17, weight: 'bold' },
  label: { size: 15, weight: 'semibold' },
};

/** From here up, text is a headline: set tight, both between lines and between letters. */
const HEADLINE_SIZE = 20;

/**
 * Noto Nastaliq Urdu needs 2.5× its size per line (1.9× above the baseline, 0.6×
 * below). Android clips anything outside a Text's box, so a smaller value cuts the
 * tops of ک/ل and the tails of ے/ں.
 */
export const URDU_LINE_HEIGHT = 2.5;

/** Big headlines would take very tall lines in Nastaliq, so they are set smaller. */
const urduSize = (size: number) => (size >= 30 ? size * 0.76 : size >= HEADLINE_SIZE ? size * 0.88 : size);

export const isUrduFont = (fontFamily?: string) => !!fontFamily?.startsWith('NotoNastaliq');

export function fontFor(size: number, weight: FontWeight = 'regular', language: Language = 'en') {
  if (language === 'ur') {
    const fontSize = Math.round(urduSize(size));
    return {
      fontFamily: fontFamilies.ur[weight],
      fontSize,
      lineHeight: Math.round(fontSize * URDU_LINE_HEIGHT),
      letterSpacing: 0,
    };
  }

  const fontSize = Math.round(size);
  const headline = fontSize >= HEADLINE_SIZE;

  return {
    fontFamily: fontFamilies.en[weight],
    fontSize,
    lineHeight: Math.round(fontSize * (headline ? 1.12 : 1.38)),
    letterSpacing: headline ? -fontSize * 0.02 : 0,
  };
}
