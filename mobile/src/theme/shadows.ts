import { Platform, ViewStyle } from 'react-native';
import type { Colors } from './colors';

const make = (color: string, elevation: number, opacity: number, radiusValue: number, offsetY: number): ViewStyle =>
  Platform.select<ViewStyle>({
    ios: {
      shadowColor: color,
      shadowOpacity: opacity,
      shadowRadius: radiusValue,
      shadowOffset: { width: 0, height: offsetY },
    },
    default: { elevation, shadowColor: color },
  });

/** Soft shadows for the given palette. */
export const makeShadows = (colors: Colors) => ({
  none: {} as ViewStyle,
  sm: make(colors.shadow, 2, 0.08, 6, 2),
  md: make(colors.shadow, 4, 0.12, 12, 4),
  lg: make(colors.shadow, 8, 0.16, 20, 8),
});

export type Shadows = ReturnType<typeof makeShadows>;
