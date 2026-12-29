import { useMemo } from 'react';
import { ImageStyle, StyleSheet, TextStyle, ViewStyle, useColorScheme } from 'react-native';
import { Colors, darkColors, lightColors } from './colors';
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
 * Builds a hook that returns styles for the current palette, created once per mode:
 *   const useStyles = makeStyles((colors, shadows) => ({ box: { backgroundColor: colors.surface } }));
 *   const styles = useStyles();
 */
export function makeStyles<T extends Record<string, ViewStyle | TextStyle | ImageStyle>>(
  factory: (colors: Colors, shadows: Shadows) => T,
): () => T {
  const cache = new Map<Colors, T>();
  return function useStyles() {
    const colors = useColors();
    const shadows = useShadows();
    return useMemo(() => {
      let styles = cache.get(colors);
      if (!styles) {
        styles = StyleSheet.create(factory(colors, shadows));
        cache.set(colors, styles);
      }
      return styles;
    }, [colors, shadows]);
  };
}
