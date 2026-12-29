import React from 'react';
import { StyleSheet, Text, TextProps, TextStyle } from 'react-native';
import { ColorName, FontWeight, MAX_FONT_SCALE, TextVariant, useColors, useTypography } from '@/theme';

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  weight?: FontWeight;
  color?: ColorName;
  align?: 'auto' | 'center' | 'start' | 'end';
  children?: React.ReactNode;
}

/**
 * App text: Bricolage Grotesque with a matching line height.
 * Never pass fontWeight in styles; use `weight` so the right font file is picked.
 */
export function AppText({ variant = 'body', weight, color = 'text', align = 'start', style, ...rest }: AppTextProps) {
  const { text } = useTypography();

  const alignment: TextStyle | undefined =
    align === 'center' ? { textAlign: 'center' } : align === 'end' ? { textAlign: 'right' } : undefined;

  const colors = useColors();
  const flat: TextStyle = StyleSheet.flatten([text(variant, weight), { color: colors[color] }, alignment, style]) ?? {};

  return <Text maxFontSizeMultiplier={MAX_FONT_SCALE} {...rest} style={flat} />;
}
