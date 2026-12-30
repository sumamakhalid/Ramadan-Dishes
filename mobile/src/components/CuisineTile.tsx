import React from 'react';
import { Pressable, StyleProp, ViewStyle } from 'react-native';
import { useTranslation } from 'react-i18next';
import { makeStyles, radius, spacing } from '@/theme';
import { cuisineColors } from '@/utils/cuisines';
import { AppText } from './AppText';
import { Plate } from './Plate';

interface CuisineTileProps {
  cuisine: string;
  count: number;
  imageUrl: string | null;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}

/** A country in its own colour, with one of its dishes peeking in from the corner. */
export function CuisineTile({ cuisine, count, imageUrl, onPress, style }: CuisineTileProps) {
  const styles = useStyles();
  const { t } = useTranslation();
  const { bg, fg } = cuisineColors(cuisine);
  const name = t(`interests.options.${cuisine}`);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${t('common.dishes', { count })}`}
      style={({ pressed }) => [styles.tile, { backgroundColor: bg }, pressed && styles.pressed, style]}
      testID={`cuisine-${cuisine}`}>
      <Plate uri={imageUrl} size={104} color={fg} style={styles.plate} />
      <AppText variant="title" weight="extrabold" style={[styles.name, { color: fg }]} numberOfLines={2}>
        {name}
      </AppText>
      <AppText variant="caption" style={{ color: fg }}>
        {t('common.dishes', { count })}
      </AppText>
    </Pressable>
  );
}

const useStyles = makeStyles(() => ({
  tile: { height: 150, borderRadius: radius.card, padding: spacing.lg, overflow: 'hidden' },
  pressed: { opacity: 0.9, transform: [{ scale: 0.98 }] },
  plate: { position: 'absolute', right: -22, bottom: -22 },
  name: { fontSize: 19, lineHeight: 22 },
}));
