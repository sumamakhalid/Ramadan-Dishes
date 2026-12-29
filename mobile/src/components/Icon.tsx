import React from 'react';
import type { LucideIcon } from 'lucide-react-native';
import { useColors } from '@/theme';

interface IconProps {
  icon: LucideIcon;
  size?: number;
  color?: string;
  strokeWidth?: number;
  fill?: string;
}

export function Icon({ icon: IconComponent, size = 22, color: colorProp, strokeWidth = 2, fill }: IconProps) {
  const colors = useColors();
  const color = colorProp ?? colors.text;

  return <IconComponent size={size} color={color} strokeWidth={strokeWidth} fill={fill ?? 'none'} />;
}
