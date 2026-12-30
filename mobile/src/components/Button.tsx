import React from 'react';
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { Colors, radius, spacing, useColors } from '@/theme';
import { AppText } from './AppText';
import { Icon } from './Icon';
import { Row } from './Row';

/** 'light' and 'dark' keep their colours in dark mode, for buttons on a coloured block. */
type Variant = 'primary' | 'accent' | 'outline' | 'ghost' | 'light' | 'dark';
type Size = 'md' | 'lg' | 'sm';

interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  icon?: LucideIcon;
  /** Custom leading element (e.g. a Google logo). */
  leading?: React.ReactNode;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  accessibilityLabel?: string;
}

const makePalette = (colors: Colors): Record<Variant, { bg: string; fg: string; pressed: string }> => ({
  primary: { bg: colors.ink, fg: colors.onInk, pressed: colors.inkPressed },
  accent: { bg: colors.primary, fg: colors.onPrimary, pressed: colors.primaryDark },
  outline: { bg: colors.surfaceMuted, fg: colors.text, pressed: colors.border },
  ghost: { bg: 'transparent', fg: colors.text, pressed: colors.surfaceMuted },
  light: { bg: colors.white, fg: colors.black, pressed: '#E4E8F2' },
  dark: { bg: colors.brandNight, fg: colors.onNight, pressed: '#1C2F5E' },
});

const heights: Record<Size, number> = { sm: 44, md: 54, lg: 60 };

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  leading,
  fullWidth = true,
  style,
  testID,
  accessibilityLabel,
}: ButtonProps) {
  const colors = useColors();
  const p = makePalette(colors)[variant];
  const inactive = disabled || loading;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: inactive, busy: loading }}
      onPress={onPress}
      disabled={inactive}
      style={({ pressed }) => [
        styles.base,
        { minHeight: heights[size], backgroundColor: pressed ? p.pressed : p.bg },
        fullWidth ? styles.fullWidth : styles.inline,
        pressed && !inactive && styles.pressed,
        inactive && styles.disabled,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={p.fg} />
      ) : (
        <Row gap={spacing.sm} justify="center">
          {leading ? <View>{leading}</View> : null}
          {icon ? <Icon icon={icon} size={20} color={p.fg} strokeWidth={2.4} /> : null}
          <AppText
            variant={size === 'sm' ? 'label' : 'button'}
            weight="bold"
            style={{ color: p.fg, flexShrink: 1 }}
            align="center"
            numberOfLines={1}
            adjustsFontSizeToFit>
            {title}
          </AppText>
        </Row>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: { alignSelf: 'stretch' },
  inline: { alignSelf: 'flex-start' },
  disabled: { opacity: 0.4 },
  pressed: { transform: [{ scale: 0.98 }] },
});
