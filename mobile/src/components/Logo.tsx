import React from 'react';
import Svg, { Circle } from 'react-native-svg';

/** Plain placeholder until the Ramadan Dishes logo is ready. Mirrors src/assets/images/logo.svg. */
export function Logo({ size = 120 }: { size?: number }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 1024 1024"
      accessibilityRole="image"
      accessibilityLabel="Ramadan Dishes">
      <Circle cx={512} cy={512} r={300} fill="#D4A843" />
    </Svg>
  );
}
