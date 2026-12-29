import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import { UtensilsCrossed } from 'lucide-react-native';
import { CachedImage } from './CachedImage';
import { Icon } from './Icon';

interface PlateProps {
  uri?: string | null;
  size: number;
  /** Colour of the cutlery drawn when there is no photo: the text colour of the block it sits on. */
  color: string;
  priority?: 'low' | 'normal' | 'high';
  style?: StyleProp<ViewStyle>;
}

/** A dish photo cut to a circle, like a plate on a coloured table. Looks deliberate without a photo too. */
export function Plate({ uri, size, color, priority, style }: PlateProps) {
  const circle = { width: size, height: size, borderRadius: size / 2 };
  if (uri) {
    return <CachedImage uri={uri} priority={priority} style={[circle, style]} />;
  }
  return (
    <View style={[circle, { alignItems: 'center', justifyContent: 'center' }, style]}>
      <View style={[circle, { position: 'absolute', backgroundColor: color, opacity: 0.16 }]} />
      <Icon icon={UtensilsCrossed} size={size * 0.34} color={color} strokeWidth={1.8} />
    </View>
  );
}
