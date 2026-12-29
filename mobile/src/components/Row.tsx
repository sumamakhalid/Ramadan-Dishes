import React from 'react';
import { StyleProp, View, ViewProps, ViewStyle } from 'react-native';

interface RowProps extends ViewProps {
  gap?: number;
  align?: ViewStyle['alignItems'];
  justify?: ViewStyle['justifyContent'];
  wrap?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Horizontal layout with gap, alignment and wrapping props. */
export function Row({ gap, align = 'center', justify, wrap, style, ...rest }: RowProps) {
  return (
    <View
      {...rest}
      style={[
        {
          flexDirection: 'row',
          alignItems: align,
          justifyContent: justify,
          flexWrap: wrap ? 'wrap' : 'nowrap',
          gap,
        },
        style,
      ]}
    />
  );
}
