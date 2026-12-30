import React from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText, Plate, Row } from '@/components';
import { makeStyles, radius, spacing, useColors } from '@/theme';
import type { DishListItem } from '@/types/api';
import { cuisineColors, CUISINES } from '@/utils/cuisines';

/** Share of the card's width for the text. */
const TEXT_SHARE = 0.56;
/** Average width of an extrabold letter, as a share of the font size, with some room to spare. */
const LETTER_WIDTH = 0.6;

/** The one dish Home opens with, in its country's colour. */
export function HeroCard({ dish, note, onPress }: { dish: DishListItem; note: string; onPress: () => void }) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const { bg, fg } = cuisineColors(dish.cuisine);
  // Android breaks a word that doesn't fit its line, so long words get smaller letters.
  const { width } = useWindowDimensions();
  const lineWidth = (width - 2 * spacing.xl - 2 * spacing.xxl) * TEXT_SHARE;
  const longestWord = Math.max(...dish.name.split(' ').map(word => word.length));
  const fontSize = Math.max(18, Math.min(31, Math.floor(lineWidth / (longestWord * LETTER_WIDTH))));
  const country = dish.cuisine ? CUISINES[dish.cuisine] : undefined;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${note}: ${dish.name}`}
      style={({ pressed }) => [styles.card, { backgroundColor: bg }, pressed && styles.pressed]}
      testID="home-hero">
      <Plate uri={dish.image_url} size={236} color={fg} priority="high" style={styles.plate} />
      <View style={styles.text}>
        {country ? (
          <AppText variant="label" weight="bold" style={{ color: fg }}>
            {`${country.flag} ${t(`interests.options.${dish.cuisine}`)}`}
          </AppText>
        ) : null}
        <AppText
          variant="h1"
          style={{ color: fg, fontSize, lineHeight: fontSize * 1.08 }}
          numberOfLines={4}
          maxFontSizeMultiplier={1}>
          {dish.name}
        </AppText>
        <AppText variant="bodySmall" weight="medium" style={{ color: fg }}>
          {note}
        </AppText>
      </View>
      <Row style={styles.pill}>
        <AppText variant="label" weight="bold" style={{ color: colors.onSun }}>
          {t('home.cookIt')}
        </AppText>
      </Row>
    </Pressable>
  );
}

const useStyles = makeStyles(colors => ({
  card: {
    minHeight: 268,
    borderRadius: radius.xl,
    padding: spacing.xxl,
    overflow: 'hidden',
    justifyContent: 'space-between',
    gap: spacing.lg,
  },
  pressed: { transform: [{ scale: 0.985 }] },
  plate: { position: 'absolute', right: -74, top: 16 },
  text: { alignSelf: 'flex-start', width: `${TEXT_SHARE * 100}%`, gap: spacing.sm },
  pill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.sun,
    borderRadius: radius.pill,
    minHeight: 44,
    paddingHorizontal: spacing.xl,
  },
}));
