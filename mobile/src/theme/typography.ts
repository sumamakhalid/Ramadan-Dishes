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
export const fontFamilies: Record<FontWeight, string> = {
  regular: 'BricolageGrotesque-Regular',
  medium: 'BricolageGrotesque-Medium',
  semibold: 'BricolageGrotesque-SemiBold',
  bold: 'BricolageGrotesque-Bold',
  extrabold: 'BricolageGrotesque-ExtraBold',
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

export function fontFor(size: number, weight: FontWeight = 'regular') {
  const fontSize = Math.round(size);
  const headline = fontSize >= HEADLINE_SIZE;

  return {
    fontFamily: fontFamilies[weight],
    fontSize,
    lineHeight: Math.round(fontSize * (headline ? 1.12 : 1.38)),
    letterSpacing: headline ? -fontSize * 0.02 : 0,
  };
}
