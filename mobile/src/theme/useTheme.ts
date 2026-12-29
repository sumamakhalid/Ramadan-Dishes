import { useMemo } from 'react';
import { TextStyle } from 'react-native';
import { useColors, useIsDark, useShadows } from './scheme';
import { radius, spacing } from './spacing';
import { FontWeight, TextVariant, fontFor, variants } from './typography';

/** Theme tokens for the current colour scheme. */
export function useTheme() {
  const typography = useTypography();
  const colors = useColors();
  const shadows = useShadows();
  const isDark = useIsDark();

  return useMemo(
    () => ({ colors, spacing, radius, shadows, isDark, typography }),
    [colors, shadows, isDark, typography],
  );
}

const font = (size: number, weight: FontWeight = 'regular'): TextStyle => fontFor(size, weight);

const text = (variant: TextVariant, weight?: FontWeight): TextStyle => {
  const v = variants[variant];
  return { ...font(v.size, weight ?? v.weight), textAlign: 'left' };
};

const typographyHelpers = { font, text };

/** Font helpers, e.g. const { text } = useTypography(); <Text style={text('h2')} /> */
export function useTypography() {
  return typographyHelpers;
}
