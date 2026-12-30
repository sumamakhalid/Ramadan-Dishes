import React from 'react';
import type { LucideIcon } from 'lucide-react-native';
import { useColors } from '@/theme';
import { useDirection } from './Row';

interface IconProps {
  icon: LucideIcon;
  size?: number;
  color?: string;
  strokeWidth?: number;
  fill?: string;
  /** Points forward or back (arrows, chevrons), so it turns around in Urdu. Not for hearts or clocks. */
  directional?: boolean;
}

export function Icon({
  icon: IconComponent,
  size = 22,
  color: colorProp,
  strokeWidth = 2,
  fill,
  directional,
}: IconProps) {
  const colors = useColors();
  const { isRTL } = useDirection();
  const color = colorProp ?? colors.text;

  return (
    <IconComponent
      size={size}
      color={color}
      strokeWidth={strokeWidth}
      fill={fill ?? 'none'}
      style={directional && isRTL ? { transform: [{ scaleX: -1 }] } : undefined}
    />
  );
}
