import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, View } from 'react-native';
import { ChefHat, ChevronDown, Clock, Leaf, RefreshCw } from 'lucide-react-native';
import { onlineManager } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/api/errors';
import {
  AppText,
  BottomSheet,
  Button,
  Chip,
  EmptyState,
  ErrorState,
  FavoriteButton,
  FilterChips,
  Icon,
  Plate,
  Row,
  Skeleton,
  SpiceIndicator,
  useDirection,
} from '@/components';
import { useCategories, useRandomDish } from '@/hooks/api';
import { useShakeToRandomize } from '@/hooks/useShakeToRandomize';
import type { RootStackScreenProps } from '@/navigation/types';
import { isVegetarian } from '@/store/aboutYouStore';
import { myCuisines } from '@/store/interestsStore';
import { makeStyles, radius, spacing } from '@/theme';
import type { DishFilters } from '@/types/api';
import { cuisineColors, CUISINES } from '@/utils/cuisines';
import { minutesLabel } from '@/utils/time';

export function RandomDishScreen({ navigation, route }: RootStackScreenProps<'RandomDish'>) {
  const styles = useStyles();
  const { t } = useTranslation();
  const categories = useCategories();
  const [category, setCategory] = useState<string | undefined>(route.params?.category);
  const [filters, setFilters] = useState<DishFilters>(() => ({
    // From a category, use the filters chosen there; otherwise start from what the user eats.
    vegetarian: route.params?.category ? route.params.vegetarian : isVegetarian(),
    maxTime: route.params?.maxTime,
    cuisines: route.params?.category ? route.params.cuisines : myCuisines(),
  }));
  const [sheetOpen, setSheetOpen] = useState(false);

  const randomFilters = useMemo(() => ({ category, ...filters }), [category, filters]);
  const { data: dish, isLoading, isFetching, isError, error, refetch, next } = useRandomDish(randomFilters);

  useShakeToRandomize(next, !isFetching);

  // Card transition: slide/fade the new dish in whenever it changes.
  const appear = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (dish) {
      appear.setValue(0);
      Animated.spring(appear, { toValue: 1, useNativeDriver: true, friction: 8, tension: 60 }).start();
    }
  }, [dish?.id, appear]); // eslint-disable-line react-hooks/exhaustive-deps

  const categoryName =
    categories.data?.find(c => c.slug === category)?.name ?? route.params?.categoryName ?? t('randomDish.anyCategory');

  const noMatch = isError && error instanceof ApiError && error.isNotFound;
  const clearFilters = () => {
    setFilters({});
    setCategory(undefined);
  };

  const { isRTL } = useDirection();
  const slideFrom = isRTL ? -40 : 40;
  const { bg, fg } = cuisineColors(dish?.cuisine);
  const country = dish?.cuisine ? CUISINES[dish.cuisine] : undefined;

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Category + filters */}
        <Row gap={spacing.sm} wrap>
          <Pressable
            onPress={() => setSheetOpen(true)}
            style={({ pressed }) => [styles.categoryChip, pressed && styles.pressed]}
            accessibilityRole="button"
            testID="random-category">
            <Row gap={spacing.xs}>
              <AppText variant="label" weight="bold">
                {categoryName}
              </AppText>
              <Icon icon={ChevronDown} size={18} />
            </Row>
          </Pressable>
        </Row>
        <View style={styles.filters}>
          <FilterChips value={filters} onChange={setFilters} />
        </View>

        {/* The dish */}
        {isLoading ? (
          <View style={styles.card}>
            <Skeleton height={470} borderRadius={radius.xl} />
          </View>
        ) : noMatch ? (
          <EmptyState
            title={t('randomDish.noDish')}
            message={error.message}
            actionLabel={t('randomDish.clearFilters')}
            onAction={clearFilters}
          />
        ) : isError ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : dish ? (
          <Animated.View
            style={[
              styles.card,
              { backgroundColor: bg },
              {
                opacity: appear,
                transform: [
                  { translateX: appear.interpolate({ inputRange: [0, 1], outputRange: [slideFrom, 0] }) },
                  { scale: appear.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) },
                ],
              },
            ]}
            testID="random-card">
            <Pressable
              onPress={() => navigation.navigate('RecipeDetail', { slug: dish.slug, name: dish.name })}
              accessibilityRole="button"
              accessibilityLabel={dish.name}
              style={styles.cardBody}>
              <Plate uri={dish.image_url} size={236} color={fg} priority="high" style={styles.plate} />
              {country ? (
                <AppText variant="label" weight="bold" style={{ color: fg }}>
                  {`${country.flag} ${t(`interests.options.${dish.cuisine}`)}`}
                </AppText>
              ) : null}
              <AppText variant="h1" style={{ color: fg }} numberOfLines={3}>
                {dish.name}
              </AppText>
              <Row gap={spacing.lg} wrap style={styles.meta}>
                <Row gap={spacing.xs}>
                  <Icon icon={Clock} size={17} color={fg} strokeWidth={2.4} />
                  <AppText variant="label" style={{ color: fg }}>
                    {minutesLabel(t, dish.total_time)}
                  </AppText>
                </Row>
                <AppText variant="label" style={{ color: fg }}>
                  {t(`difficulty.${dish.difficulty}`)}
                </AppText>
                <Row gap={spacing.xs}>
                  <SpiceIndicator level={dish.spice_level} size={17} color={fg} />
                  <AppText variant="label" style={{ color: fg }}>
                    {t(`spice.${dish.spice_level}`)}
                  </AppText>
                </Row>
                {dish.is_vegetarian ? (
                  <Row gap={spacing.xs}>
                    <Icon icon={Leaf} size={17} color={fg} strokeWidth={2.4} />
                    <AppText variant="label" style={{ color: fg }}>
                      {t('common.vegetarian')}
                    </AppText>
                  </Row>
                ) : null}
              </Row>
              {dish.description ? (
                <AppText variant="bodySmall" numberOfLines={3} style={[styles.description, { color: fg }]}>
                  {dish.description}
                </AppText>
              ) : null}
            </Pressable>
            <FavoriteButton dishId={dish.id} size={21} style={styles.heart} />
          </Animated.View>
        ) : null}

        {!noMatch && !onlineManager.isOnline() ? (
          <AppText variant="caption" color="primary" align="center" style={styles.hint}>
            {t('offline.fromCache')}
          </AppText>
        ) : null}
        {!noMatch ? (
          <AppText variant="caption" color="muted" align="center" style={styles.hint}>
            {t('randomDish.shakeHint')}
          </AppText>
        ) : null}
      </ScrollView>

      {!noMatch && !isError ? (
        <Row gap={spacing.md} style={styles.footer}>
          <Button
            title={t('randomDish.tryAnother')}
            icon={RefreshCw}
            variant="outline"
            onPress={next}
            loading={isFetching && !isLoading}
            disabled={isFetching}
            fullWidth={false}
            style={styles.flex}
            testID="try-another"
          />
          <Button
            title={t('randomDish.cookThis')}
            icon={ChefHat}
            onPress={() => dish && navigation.navigate('RecipeDetail', { slug: dish.slug, name: dish.name })}
            disabled={!dish || isFetching}
            fullWidth={false}
            style={styles.flex}
            testID="cook-this"
          />
        </Row>
      ) : null}

      <BottomSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} title={t('randomDish.chooseCategory')}>
        <View style={styles.sheetList}>
          {[{ slug: undefined, name: t('randomDish.anyCategory') }, ...(categories.data ?? [])].map(item => (
            <Chip
              key={item.slug ?? 'any'}
              label={item.name}
              selected={item.slug === category}
              onPress={() => {
                setCategory(item.slug);
                setSheetOpen(false);
              }}
              testID={`sheet-category-${item.slug ?? 'any'}`}
            />
          ))}
        </View>
      </BottomSheet>
    </View>
  );
}

const useStyles = makeStyles(colors => ({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm, paddingBottom: spacing.xxl, flexGrow: 1 },
  categoryChip: {
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  pressed: { opacity: 0.85 },
  filters: { marginTop: spacing.md },
  card: { marginTop: spacing.lg, borderRadius: radius.xl, overflow: 'hidden' },
  cardBody: { padding: spacing.xxl, gap: spacing.xs },
  plate: { alignSelf: 'center', marginBottom: spacing.lg },
  heart: { position: 'absolute', top: spacing.lg, right: spacing.lg },
  meta: { marginTop: spacing.sm },
  description: { marginTop: spacing.sm },
  hint: { marginTop: spacing.lg },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    backgroundColor: colors.background,
  },
  sheetList: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' },
}));
