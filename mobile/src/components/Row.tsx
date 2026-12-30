import React from 'react';
import { StyleProp, View, ViewProps, ViewStyle } from 'react-native';
import { useLanguageStore } from '@/store/languageStore';

interface RowProps extends ViewProps {
  gap?: number;
  align?: ViewStyle['alignItems'];
  justify?: ViewStyle['justifyContent'];
  wrap?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Horizontal layout with gap, alignment and wrapping props. Starts at the right in Urdu. */
export function Row({ gap, align = 'center', justify, wrap, style, ...rest }: RowProps) {
  const { row } = useDirection();
  return (
    <View
      {...rest}
      style={[
        {
          flexDirection: row,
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

/** For styles outside makeStyles that must follow the reading direction. */
export function useDirection(): { isRTL: boolean; row: 'row' | 'row-reverse' } {
  const isRTL = useLanguageStore(s => s.isRTL);
  return { isRTL, row: isRTL ? 'row-reverse' : 'row' };
}
