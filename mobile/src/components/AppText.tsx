import React from 'react';
import { StyleSheet, Text, TextProps, TextStyle } from 'react-native';
import { ColorName, FontWeight, MAX_FONT_SCALE, TextVariant, isUrduFont, useColors, useTypography } from '@/theme';

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  weight?: FontWeight;
  color?: ColorName;
  align?: 'auto' | 'center' | 'start' | 'end';
  children?: React.ReactNode;
}

/**
 * App text in the font of the current language, with a matching line height, that
 * starts at the right in Urdu.
 * Never pass fontWeight in styles; use `weight` so the right font file is picked.
 */
export function AppText({ variant = 'body', weight, color = 'text', align = 'start', style, ...rest }: AppTextProps) {
  const { text, isRTL } = useTypography();

  const alignment: TextStyle | undefined =
    align === 'center'
      ? { textAlign: 'center' }
      : align === 'end'
      ? { textAlign: isRTL ? 'left' : 'right' }
      : undefined;

  const colors = useColors();
  const base = text(variant, weight);
  const flat: TextStyle = StyleSheet.flatten([base, { color: colors[color] }, alignment, style]) ?? {};

  return (
    <Text
      maxFontSizeMultiplier={MAX_FONT_SCALE}
      {...rest}
      style={isUrduFont(flat.fontFamily) ? forNastaliq(flat, base) : flat}
    />
  );
}

/**
 * Sizes set by a screen are meant for Latin letters: with their tight lines, Android
 * would cut Urdu off, so Urdu keeps the size of its variant. Letters such as ک and ب
 * also swing past the edges of their box, so they get a small inner margin.
 */
function forNastaliq(style: TextStyle, base: TextStyle): TextStyle {
  const hasOwnPadding =
    style.padding !== undefined ||
    style.paddingHorizontal !== undefined ||
    style.paddingLeft !== undefined ||
    style.paddingRight !== undefined;
  const size = { fontSize: base.fontSize, lineHeight: base.lineHeight, letterSpacing: 0 };
  return hasOwnPadding
    ? { ...style, ...size }
    : { ...style, ...size, paddingHorizontal: Math.ceil((base.fontSize ?? 14) * 0.2) };
}
