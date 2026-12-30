import React from 'react';
import { Pressable, StyleProp, ViewStyle } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { AppText, Icon } from '@/components';
import { makeStyles, radius, spacing } from '@/theme';

interface ActionTileProps {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  bg: string;
  fg: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  testID: string;
}

/** A block of colour that starts something, e.g. "Surprise me". */
export function ActionTile({ icon, title, subtitle, bg, fg, onPress, style, testID }: ActionTileProps) {
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.tile, { backgroundColor: bg }, pressed && styles.pressed, style]}
      testID={testID}>
      <Icon icon={icon} size={30} color={fg} strokeWidth={2.2} />
      <AppText variant="title" weight="extrabold" style={[styles.title, { color: fg }]}>
        {title}
      </AppText>
      <AppText variant="caption" style={{ color: fg }}>
        {subtitle}
      </AppText>
    </Pressable>
  );
}

const useStyles = makeStyles(() => ({
  tile: {
    flex: 1,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.xs,
    minHeight: 142,
    alignItems: 'flex-start',
  },
  title: { marginTop: 'auto', paddingTop: spacing.md, fontSize: 19, lineHeight: 22 },
  pressed: { opacity: 0.9, transform: [{ scale: 0.98 }] },
}));
