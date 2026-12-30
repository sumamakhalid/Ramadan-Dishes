import React from 'react';
import { Pressable, StyleProp, View, ViewStyle } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ColorBlock, Colors, makeStyles, radius, spacing, useColors } from '@/theme';
import { AppText } from './AppText';
import { Plate } from './Plate';

/** Each meal has its own soft colour; the strong ones belong to the countries. */
const blockFor = (slug: string, c: Colors): ColorBlock =>
  ({
    breakfast: { bg: c.sun, fg: c.onSun },
    lunch: { bg: c.lime, fg: c.onLime },
    dinner: { bg: c.sky, fg: c.onSky },
    snacks: { bg: c.peach, fg: c.onPeach },
    sehri: { bg: c.lilac, fg: c.onLilac },
    iftar: { bg: c.sun, fg: c.onSun },
    drinks: { bg: c.lime, fg: c.onLime },
    'sweet-dish': { bg: c.pink, fg: c.onPink },
  }[slug] ?? { bg: c.lilac, fg: c.onLilac });

interface CategoryCardProps {
  /** A category, or a Ramadan meal. */
  category: { slug: string; name: string; image_url: string | null; thumbnail_url?: string | null; dish_count: number };
  onPress?: () => void;
  /** 'wide' = full-width card; 'tile' = small one for a sideways row. */
  variant?: 'wide' | 'tile';
  style?: StyleProp<ViewStyle>;
}

export const CategoryCard = React.memo(function CategoryCardView({
  category,
  onPress,
  variant = 'wide',
  style,
}: CategoryCardProps) {
  const styles = useStyles();
  const { t } = useTranslation();
  const { bg, fg } = blockFor(category.slug, useColors());
  const tile = variant === 'tile';

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={category.name}
      style={({ pressed }) => [
        styles.card,
        tile ? styles.tile : styles.wide,
        { backgroundColor: bg },
        pressed && styles.pressed,
        style,
      ]}>
      <Plate
        uri={tile ? category.thumbnail_url ?? category.image_url : category.image_url}
        size={tile ? 92 : 150}
        color={fg}
        style={tile ? styles.tilePlate : styles.widePlate}
      />
      <View style={tile ? undefined : styles.wideText}>
        <AppText variant={tile ? 'title' : 'h2'} weight="extrabold" style={{ color: fg }} numberOfLines={2}>
          {category.name}
        </AppText>
        <AppText variant={tile ? 'caption' : 'label'} style={{ color: fg }}>
          {t('common.dishes', { count: category.dish_count })}
        </AppText>
      </View>
    </Pressable>
  );
});

const useStyles = makeStyles(() => ({
  card: { borderRadius: radius.card, overflow: 'hidden', padding: spacing.lg },
  wide: { height: 118, justifyContent: 'center' },
  wideText: { alignSelf: 'flex-start', maxWidth: '62%', gap: spacing.xxs },
  widePlate: { position: 'absolute', right: -20, top: -16 },
  tile: { width: 138, height: 148 },
  tilePlate: { position: 'absolute', right: -16, bottom: -18 },
  pressed: { opacity: 0.9, transform: [{ scale: 0.98 }] },
}));
