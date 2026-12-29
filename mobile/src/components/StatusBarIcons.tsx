import React from 'react';
import { StatusBar } from 'react-native';
import { useIsFocused } from '@react-navigation/native';

/**
 * Clock and battery colour for a screen with its own coloured top. Only while it
 * is the screen in front, so it doesn't leak to the ones opened from it.
 */
export function StatusBarIcons({ on }: { on: string }) {
  const focused = useIsFocused();
  return focused ? <StatusBar barStyle={on === '#FFFFFF' ? 'light-content' : 'dark-content'} /> : null;
}
