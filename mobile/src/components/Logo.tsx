import React from 'react';
import Svg, { Path } from 'react-native-svg';
import { SYMBOL_PATH, WORDMARK_PATH } from '@/assets/logoPaths';
import { lightColors } from '@/theme';

/** The logo's symbol in gold. Always place it on navy. */
export function Logo({ size = 120 }: { size?: number }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="-205 -205 410 410"
      accessibilityRole="image"
      accessibilityLabel="Ramadan Dishes">
      <Path d={SYMBOL_PATH} fill={lightColors.brand} fillRule="evenodd" />
    </Svg>
  );
}

/** The name as it is drawn in the logo. */
export function LogoName({ width = 240 }: { width?: number }) {
  return (
    <Svg
      width={width}
      height={(width * 184) / 664}
      viewBox="-332 250 664 184"
      accessibilityRole="image"
      accessibilityLabel="Ramadan Dishes">
      <Path d={WORDMARK_PATH} fill={lightColors.brand} fillRule="evenodd" />
    </Svg>
  );
}
