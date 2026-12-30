import { useMemo } from 'react';
import { ImageStyle, StyleSheet, TextStyle, ViewStyle, useColorScheme } from 'react-native';
import { useLanguageStore } from '@/store/languageStore';
import { Colors, darkColors, lightColors } from './colors';
import { mirrorStyle } from './mirror';
import { Shadows, makeShadows } from './shadows';

const lightShadows = makeShadows(lightColors);
const darkShadows = makeShadows(darkColors);

/** True when the app is showing its dark palette (system or user choice). */
export function useIsDark(): boolean {
  return useColorScheme() === 'dark';
}

/** The palette for the current light/dark mode. */
export function useColors(): Colors {
  return useIsDark() ? darkColors : lightColors;
}

/** Shadows tuned for the current palette. */
export function useShadows(): Shadows {
  return useIsDark() ? darkShadows : lightShadows;
}

/**
 * Builds a hook that returns styles for the current palette and reading direction, created once for each.
 * Write them for left-to-right; in Urdu they are mirrored (see mirrorStyle):
 *   const useStyles = makeStyles((colors, shadows) => ({ box: { backgroundColor: colors.surface } }));
 *   const styles = useStyles();
 */
export function makeStyles<T extends Record<string, ViewStyle | TextStyle | ImageStyle>>(
  factory: (colors: Colors, shadows: Shadows) => T,
): () => T {
  const caches = { ltr: new Map<Colors, T>(), rtl: new Map<Colors, T>() };
  return function useStyles() {
    const colors = useColors();
    const shadows = useShadows();
    const isRTL = useLanguageStore(s => s.isRTL);
    return useMemo(() => {
      const cache = isRTL ? caches.rtl : caches.ltr;
      let styles = cache.get(colors);
      if (!styles) {
        const made = factory(colors, shadows);
        styles = StyleSheet.create(
          isRTL
            ? (Object.fromEntries(Object.entries(made).map(([key, style]) => [key, mirrorStyle(style)])) as T)
            : made,
        );
        cache.set(colors, styles);
      }
      return styles;
    }, [colors, shadows, isRTL]);
  };
}
