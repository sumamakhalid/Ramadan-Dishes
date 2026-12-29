import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChefHat } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { AppText, Button, Icon, Plate, Row, StatusBarIcons } from '@/components';
import { makeStyles, radius, spacing, useColors } from '@/theme';
import type { DishListItem } from '@/types/api';

/** Home opens after this, even if the AI is slow; the rest of the dishes then appear there. */
const MAX_WAIT_MS = 120_000;
/** From here on, people who don't want to wait can go to Home. */
const CAN_LEAVE_MS = 30_000;
const PLATE = 220;

interface PreparingDishesProps {
  /** The dish that was finished last. */
  latest?: DishListItem;
  ready: number;
  /** Null until the server has answered. */
  target: number | null;
  onLeave: () => void;
}

/** Fills the wait before Home while the AI makes the first dishes. */
export function PreparingDishes({ latest, ready, target, onLeave }: PreparingDishesProps) {
  const styles = useStyles();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const [canLeave, setCanLeave] = useState(false);

  useEffect(() => {
    const offer = setTimeout(() => setCanLeave(true), CAN_LEAVE_MS);
    const leave = setTimeout(onLeave, MAX_WAIT_MS);
    return () => {
      clearTimeout(offer);
      clearTimeout(leave);
    };
  }, [onLeave]);

  return (
    <View
      style={[styles.root, { paddingTop: insets.top + spacing.xxl, paddingBottom: insets.bottom + spacing.xxl }]}
      testID="preparing-dishes">
      <StatusBarIcons on={colors.onSun} />
      <View style={styles.middle}>
        {latest?.image_url ? (
          <Plate uri={latest.image_url} size={PLATE} color={colors.onSun} />
        ) : (
          <View style={styles.emptyPlate}>
            <Icon icon={ChefHat} size={88} color={colors.onSun} strokeWidth={1.8} />
          </View>
        )}
        <AppText variant="label" weight="bold" align="center" numberOfLines={2} style={[styles.color, styles.latest]}>
          {latest ? t('preparing.finished', { name: latest.name }) : ' '}
        </AppText>

        <AppText variant="display" align="center" style={styles.color} accessibilityRole="header">
          {t('preparing.title')}
        </AppText>
        <AppText variant="body" weight="medium" align="center" style={styles.color}>
          {t('preparing.text')}
        </AppText>
      </View>

      <View style={styles.progress} accessible accessibilityLiveRegion="polite">
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${target ? Math.min(1, ready / target) * 100 : 0}%` }]} />
        </View>
        <Row gap={spacing.sm} justify="center">
          <ActivityIndicator size="small" color={colors.onSun} />
          <AppText variant="label" weight="bold" style={styles.color}>
            {target ? t('preparing.count', { ready: Math.min(ready, target), total: target }) : t('preparing.starting')}
          </AppText>
        </Row>
      </View>
      <View style={styles.leave}>
        {canLeave ? (
          <Button title={t('preparing.leave')} variant="dark" onPress={onLeave} testID="preparing-leave" />
        ) : null}
      </View>
    </View>
  );
}

const useStyles = makeStyles(colors => ({
  root: { flex: 1, backgroundColor: colors.sun, paddingHorizontal: spacing.xxl },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  color: { color: colors.onSun },
  emptyPlate: {
    width: PLATE,
    height: PLATE,
    borderRadius: PLATE / 2,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  latest: { minHeight: 40, marginTop: spacing.sm },
  progress: { gap: spacing.md },
  track: { height: 10, borderRadius: radius.pill, backgroundColor: colors.white, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill, backgroundColor: colors.onSun },
  // Keeps its room, so nothing moves when the button appears.
  leave: { minHeight: 56, marginTop: spacing.xl, justifyContent: 'center' },
}));
