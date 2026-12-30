import React from 'react';
import { StatusBar } from 'react-native';
import { useIsFocused } from '@react-navigation/native';

/** True for a light colour such as white or cream, given as #rrggbb. */
const isLight = (hex: string) => [1, 3, 5].reduce((sum, i) => sum + parseInt(hex.slice(i, i + 2), 16), 0) / 3 > 140;

/**
 * Clock and battery colour for a screen with its own coloured top: light when the text
 * there (`on`) is light. Only while it is the screen in front, so it doesn't leak to the
 * ones opened from it.
 */
export function StatusBarIcons({ on }: { on: string }) {
  const focused = useIsFocused();
  return focused ? <StatusBar barStyle={isLight(on) ? 'light-content' : 'dark-content'} /> : null;
}
