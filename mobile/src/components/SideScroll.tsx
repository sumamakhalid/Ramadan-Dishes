import React, { useRef } from 'react';
import { ScrollView, StyleProp, ViewStyle } from 'react-native';
import { useDirection } from './Row';

interface SideScrollProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
}

/** A sideways row of chips. In Urdu it starts at the right and scrolls to the left. */
export function SideScroll({ children, style, contentContainerStyle }: SideScrollProps) {
  const { isRTL, row } = useDirection();
  const scroller = useRef<React.ComponentRef<typeof ScrollView>>(null);

  return (
    <ScrollView
      // A new row for the other direction, so it doesn't keep the old scroll position.
      key={row}
      ref={scroller}
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={style}
      contentContainerStyle={[{ flexGrow: 1 }, contentContainerStyle, { flexDirection: row }]}
      onContentSizeChange={() => isRTL && scroller.current?.scrollToEnd({ animated: false })}>
      {children}
    </ScrollView>
  );
}
