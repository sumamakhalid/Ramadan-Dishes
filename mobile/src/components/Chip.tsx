import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { LucideIcon, X } from 'lucide-react-native';
import { HIT_SLOP, radius, spacing, useColors } from '@/theme';
import { AppText } from './AppText';
import { Emoji } from './Emoji';
import { Icon } from './Icon';
import { Row } from './Row';

interface ChipProps {
  label: string;
  /** Emoji or short text shown before the label. */
  leading?: string;
  icon?: LucideIcon;
  selected?: boolean;
  onPress?: () => void;
  /** Shows an ✕ and calls this when pressed. */
  onRemove?: () => void;
  /** 'success' is a soft green, for things someone has or eats. */
  tone?: 'default' | 'success';
  size?: 'sm' | 'md';
  testID?: string;
}

export function Chip({
  label,
  leading,
  icon,
  selected,
  onPress,
  onRemove,
  tone = 'default',
  size = 'md',
  testID,
}: ChipProps) {
  const colors = useColors();
  const { bg, fg } =
    tone === 'success'
      ? { bg: colors.successLight, fg: colors.success }
      : selected
      ? { bg: colors.ink, fg: colors.onInk }
      : { bg: colors.surfaceMuted, fg: colors.text };

  return (
    <Pressable
      testID={testID}
      onPress={onPress ?? onRemove}
      disabled={!onPress && !onRemove}
      hitSlop={{ top: 4, bottom: 4 }}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        size === 'sm' && styles.small,
        { backgroundColor: bg },
        pressed && styles.pressed,
      ]}>
      <Row gap={spacing.xs + 2}>
        {leading ? <Emoji style={size === 'sm' ? styles.emojiSmall : styles.emoji}>{leading}</Emoji> : null}
        {icon ? <Icon icon={icon} size={size === 'sm' ? 14 : 17} color={fg} strokeWidth={2.3} /> : null}
        <AppText
          variant={size === 'sm' ? 'caption' : 'label'}
          weight="semibold"
          style={{ color: fg }}
          numberOfLines={1}>
          {label}
        </AppText>
        {onRemove ? (
          <Pressable hitSlop={HIT_SLOP} onPress={onRemove} accessibilityRole="button" accessibilityLabel={`✕ ${label}`}>
            <Icon icon={X} size={15} color={fg} strokeWidth={2.6} />
          </Pressable>
        ) : null}
      </Row>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { borderRadius: radius.pill, paddingHorizontal: spacing.lg, minHeight: 44, justifyContent: 'center' },
  emoji: { fontSize: 15, lineHeight: 21 },
  emojiSmall: { fontSize: 13, lineHeight: 18 },
  small: { minHeight: 32, paddingHorizontal: spacing.md },
  pressed: { opacity: 0.75, transform: [{ scale: 0.97 }] },
});
