import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Sparkles } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { AppText, Button, Icon } from '@/components';
import { ApiError } from '@/api/errors';
import { makeStyles, radius, spacing, useColors } from '@/theme';

interface MakingDishesCardProps {
  making: boolean;
  error: unknown;
  onRetry: () => void;
}

/** Says that the AI is still making dishes, or why it stopped. */
export function MakingDishesCard({ making, error, onRetry }: MakingDishesCardProps) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  if (!making && !error) {
    return null;
  }

  return (
    <View style={styles.card} accessibilityLiveRegion="polite" testID="making-dishes">
      {making ? (
        <ActivityIndicator color={colors.onSun} />
      ) : (
        <Icon icon={Sparkles} size={22} color={colors.onSun} strokeWidth={2.4} />
      )}
      <View style={styles.text}>
        <AppText variant="title" style={styles.color}>
          {t(making ? 'home.makingTitle' : 'home.makingStopped')}
        </AppText>
        <AppText variant="caption" style={styles.color}>
          {making ? t('home.makingHint') : error instanceof ApiError ? error.message : t('errors.generic')}
        </AppText>
        {making ? null : (
          <Button title={t('common.retry')} size="sm" variant="dark" onPress={onRetry} style={styles.button} />
        )}
      </View>
    </View>
  );
}

const useStyles = makeStyles(colors => ({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.sun,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  text: { flex: 1, gap: spacing.xs },
  color: { color: colors.onSun },
  button: { alignSelf: 'flex-start', marginTop: spacing.sm },
}));
