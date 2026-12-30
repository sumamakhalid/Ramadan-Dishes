import React from 'react';
import { Pressable, StyleProp, View, ViewStyle } from 'react-native';
import { Clock, Flame, Leaf } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import type { DishListItem } from '@/types/api';
import { makeStyles, radius, spacing, useColors } from '@/theme';
import { cuisineColors } from '@/utils/cuisines';
import { minutesLabel } from '@/utils/time';
import { AppText } from './AppText';
import { CachedImage } from './CachedImage';
import { CountryLabel } from './CountryLabel';
import { FavoriteButton } from './FavoriteButton';
import { Icon } from './Icon';
import { Plate } from './Plate';
import { Row } from './Row';

interface DishCardProps {
  dish: DishListItem;
  onPress?: () => void;
  /** 'grid' fills its column; 'horizontal' is fixed width for carousels; 'list' is a compact row. */
  variant?: 'grid' | 'horizontal' | 'list';
  /** Replaces the usual heart (which is synced with the favorites cache; guests get the login prompt). */
  heart?: React.ReactNode;
  /** Extra content under the meta row (e.g. missing ingredients). */
  footer?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** One flame per level; nothing for a dish that isn't spicy. */
export function SpiceIndicator({ level, size = 14, color }: { level: number; size?: number; color?: string }) {
  const colors = useColors();
  const { t } = useTranslation();
  const tint = color ?? colors.primary;
  if (level <= 0) {
    return null;
  }
  return (
    <Row accessible accessibilityLabel={t(`spice.${level}`)}>
      {Array.from({ length: level }).map((_, i) => (
        <Icon key={i} icon={Flame} size={size} color={tint} fill={tint} />
      ))}
    </Row>
  );
}

export const DishCard = React.memo(function DishCardView({
  dish,
  onPress,
  variant = 'grid',
  heart,
  footer,
  style,
}: DishCardProps) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const isList = variant === 'list';
  const block = cuisineColors(dish.cuisine);

  // A dish without a photo shows cutlery on its country's colour instead of an empty box.
  const image = (
    <View style={[isList ? styles.listImage : styles.image, { backgroundColor: block.bg }]}>
      {dish.image_url ? (
        <CachedImage uri={dish.image_url} style={styles.fill} />
      ) : (
        <Plate size={isList ? 60 : 108} color={block.fg} />
      )}
      {isList ? null : (
        <>
          <View style={styles.country}>
            <CountryLabel cuisine={dish.cuisine} />
          </View>
          <View style={styles.heart}>{heart ?? <FavoriteButton dishId={dish.id} size={19} />}</View>
        </>
      )}
    </View>
  );

  const text = (
    <>
      <AppText variant="title" numberOfLines={2}>
        {dish.name}
      </AppText>
      <Row gap={spacing.sm} wrap>
        <Row gap={spacing.xs}>
          <Icon icon={Clock} size={14} color={colors.muted} />
          <AppText variant="caption" color="muted">
            {minutesLabel(t, dish.total_time)}
          </AppText>
        </Row>
        <AppText variant="caption" color="muted">
          {t(`difficulty.${dish.difficulty}`)}
        </AppText>
        <SpiceIndicator level={dish.spice_level} />
        {dish.is_vegetarian ? (
          <View accessible accessibilityLabel={t('common.vegetarian')}>
            <Icon icon={Leaf} size={14} color={colors.success} strokeWidth={2.4} />
          </View>
        ) : null}
      </Row>
    </>
  );

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={dish.name}
      style={({ pressed }) => [
        variant === 'horizontal' && styles.horizontal,
        isList && styles.list,
        pressed && styles.pressed,
        style,
      ]}>
      {isList ? (
        <Row gap={spacing.lg}>
          {image}
          <View style={styles.listText}>
            {text}
            <CountryLabel cuisine={dish.cuisine} />
            {footer}
          </View>
        </Row>
      ) : (
        <>
          {image}
          <View style={styles.text}>
            {text}
            {footer}
          </View>
        </>
      )}
    </Pressable>
  );
});

const useStyles = makeStyles(colors => ({
  horizontal: { width: 184 },
  list: { backgroundColor: colors.surface, borderRadius: radius.card, padding: spacing.md },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  fill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  image: {
    height: 184,
    borderRadius: radius.card,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  listImage: {
    width: 92,
    height: 92,
    borderRadius: radius.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  country: { position: 'absolute', left: spacing.sm, bottom: spacing.sm, right: spacing.sm },
  heart: { position: 'absolute', top: spacing.sm, right: spacing.sm },
  text: { paddingTop: spacing.sm + 2, paddingHorizontal: spacing.xxs, gap: spacing.xs },
  listText: { flex: 1, gap: spacing.xs + 1 },
}));
