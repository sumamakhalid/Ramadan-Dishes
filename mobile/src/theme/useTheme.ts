import { useMemo } from 'react';
import { TextStyle } from 'react-native';
import type { Language } from '@/i18n/languages';
import { useLanguageStore } from '@/store/languageStore';
import { useColors, useIsDark, useShadows } from './scheme';
import { radius, spacing } from './spacing';
import { FontWeight, TextVariant, fontFor, variants } from './typography';

/** Theme tokens for the current colour scheme and language. */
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

function helpersFor(language: Language) {
  const isRTL = language === 'ur';
  const font = (size: number, weight: FontWeight = 'regular'): TextStyle => fontFor(size, weight, language);

  const text = (variant: TextVariant, weight?: FontWeight): TextStyle => {
    const v = variants[variant];
    return {
      ...font(v.size, weight ?? v.weight),
      textAlign: isRTL ? 'right' : 'left',
      writingDirection: isRTL ? 'rtl' : 'ltr',
    };
  };

  return { isRTL, font, text };
}

const helpers = { en: helpersFor('en'), ur: helpersFor('ur') };

/** Font helpers for the current language, e.g. const { text } = useTypography(); <Text style={text('h2')} /> */
export function useTypography() {
  return helpers[useLanguageStore(s => s.language)];
}
