import React from 'react';
import { View } from 'react-native';
import { LucideIcon, UtensilsCrossed } from 'lucide-react-native';
import { makeStyles, spacing, useColors } from '@/theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { Icon } from './Icon';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
}

export function EmptyState({
  icon = UtensilsCrossed,
  title,
  message,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
}: EmptyStateProps) {
  const styles = useStyles();
  const colors = useColors();
  return (
    <View style={styles.container}>
      <View style={styles.bubble}>
        <Icon icon={icon} size={46} color={colors.onSun} strokeWidth={2.2} />
      </View>
      <AppText variant="h2" align="center">
        {title}
      </AppText>
      {message ? (
        <AppText variant="body" color="textSecondary" align="center" style={styles.message}>
          {message}
        </AppText>
      ) : null}
      {actionLabel && onAction ? <Button title={actionLabel} onPress={onAction} style={styles.action} /> : null}
      {secondaryActionLabel && onSecondaryAction ? (
        <Button title={secondaryActionLabel} onPress={onSecondaryAction} variant="ghost" style={styles.secondary} />
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(colors => ({
  container: { alignItems: 'center', justifyContent: 'center', padding: spacing.xxl, flexGrow: 1 },
  bubble: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: colors.sun,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  message: { marginTop: spacing.sm, maxWidth: 320 },
  action: { marginTop: spacing.xl, minWidth: 220 },
  secondary: { marginTop: spacing.xs, minWidth: 220 },
}));
