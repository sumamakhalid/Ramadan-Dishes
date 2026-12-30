import React from 'react';
import { StyleProp, Text, TextStyle } from 'react-native';
import { MAX_FONT_SCALE } from '@/theme';

/** An emoji used as a picture. Without a text font, so it looks the same in every language. */
export function Emoji({ children, style }: { children: string; style: StyleProp<TextStyle> }) {
  return (
    <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={style} importantForAccessibility="no">
      {children}
    </Text>
  );
}
