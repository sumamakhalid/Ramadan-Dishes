import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AppState, FlatList, Pressable, RefreshControl, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Moon, Refrigerator, Search, Sparkles, Sunset } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import {
  AppText,
  Button,
  Chip,
  DishCard,
  EmptyState,
  ErrorState,
  Icon,
  LanguageToggle,
  LoadingSkeleton,
  Row,
  SectionHeader,
  SideScroll,
  Skeleton,
} from '@/components';
import { useMealDishes } from '@/hooks/api';
import type { AppTabScreenProps } from '@/navigation/types';
import { toast } from '@/store/toastStore';
import { makeStyles, radius, spacing, useColors } from '@/theme';
import type { DishListItem, Meal } from '@/types/api';
import { LIST_PERFORMANCE } from '@/utils/listPerformance';
import { dishOfTheDay, IftarFilter, IFTAR_TYPES, mealForTime, ofIftarType } from '@/utils/ramadan';
import { HeroCard } from './HeroCard';

const MEALS = [
  { meal: 'sehri', icon: Moon },
  { meal: 'iftar', icon: Sunset },
] as const;

export function RamadanHome({ navigation }: AppTabScreenProps<'Home'>) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { meal, setMeal, today } = useMealNow();
  const [iftarType, setIftarType] = useState<IftarFilter>();
  const type = meal === 'iftar' ? iftarType : undefined;

  const query = useMealDishes(meal);
  const all = useMemo(() => query.data ?? [], [query.data]);
  const hero = useMemo(() => dishOfTheDay(all, today), [all, today]);
  // Today's dish is already at the top; with a filter on, the list shows everything that fits it.
  const dishes = useMemo(
    () => (type ? ofIftarType(all, type) : all.filter(dish => dish.id !== hero?.id)),
    [all, type, hero],
  );

  const openDish = (dish: DishListItem) => navigation.navigate('RecipeDetail', { slug: dish.slug, name: dish.name });

  const suggest = () => {
    if (!all.length) {
      toast.info(t(`ramadan.none.${meal}`));
      return;
    }
    // A filter without dishes would leave nothing to suggest, so then it picks from all of them.
    navigation.navigate('SuggestDish', { meal, iftarType: ofIftarType(all, type).length ? type : undefined });
  };

  const header = (
    <>
      <Row justify="space-between" gap={spacing.md}>
        <LanguageToggle />
        <Pressable
          onPress={() => navigation.navigate('Search')}
          accessibilityRole="button"
          accessibilityLabel={t('home.search')}
          style={({ pressed }) => [styles.search, pressed && styles.pressed]}
          testID="home-search">
          <Icon icon={Search} size={23} strokeWidth={2.5} />
        </Pressable>
      </Row>

      <Row style={styles.meals}>
        {MEALS.map(({ meal: value, icon }) => {
          const selected = value === meal;
          return (
            <Pressable
              key={value}
              onPress={() => setMeal(value)}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              style={[styles.meal, selected && styles.mealSelected]}
              testID={`home-${value}`}>
              <Row gap={spacing.sm} justify="center">
                <Icon icon={icon} size={21} color={selected ? colors.onInk : colors.textSecondary} />
                <AppText variant="title" color={selected ? 'onInk' : 'textSecondary'}>
                  {t(`ramadan.${value}`)}
                </AppText>
              </Row>
            </Pressable>
          );
        })}
      </Row>

      <Pressable
        onPress={suggest}
        disabled={!query.data}
        accessibilityRole="button"
        accessibilityState={{ disabled: !query.data }}
        style={({ pressed }) => [styles.suggest, !all.length && styles.disabled, pressed && styles.pressed]}
        testID="home-suggest">
        <Row gap={spacing.md} justify="center">
          <Icon icon={Sparkles} size={28} color={colors.onSun} strokeWidth={2.3} />
          <AppText variant="h2" color="onSun" style={styles.suggestText}>
            {t('suggest.title')}
          </AppText>
        </Row>
      </Pressable>
      <Button
        title={t('home.kitchenTitle')}
        icon={Refrigerator}
        variant="outline"
        onPress={() => navigation.navigate('IngredientFinder')}
        testID="home-kitchen"
      />

      {hero ? (
        <View style={styles.hero}>
          <HeroCard dish={hero} note={t(`ramadan.today.${meal}`)} onPress={() => openDish(hero)} />
        </View>
      ) : query.isLoading ? (
        <View style={styles.hero}>
          <Skeleton height={268} borderRadius={radius.xl} />
        </View>
      ) : null}

      {all.length ? <SectionHeader title={t(`ramadan.all.${meal}`)} /> : null}
      {all.length && meal === 'iftar' ? (
        <View style={styles.filters}>
          <SideScroll contentContainerStyle={styles.chips}>
            <Chip
              label={t('filters.all')}
              selected={!type}
              onPress={() => setIftarType(undefined)}
              testID="iftar-type-all"
            />
            {IFTAR_TYPES.map(value => (
              <Chip
                key={value}
                label={t(`ramadan.types.${value}`)}
                selected={type === value}
                onPress={() => setIftarType(value)}
                testID={`iftar-type-${value}`}
              />
            ))}
          </SideScroll>
        </View>
      ) : null}
    </>
  );

  const empty = query.isLoading ? (
    <LoadingSkeleton count={3} style={styles.loading} />
  ) : !query.data ? (
    <ErrorState error={query.error} onRetry={() => query.refetch()} />
  ) : !all.length || type ? (
    <EmptyState title={t(type ? 'ramadan.emptyType' : 'ramadan.empty')} />
  ) : undefined;

  return (
    <View style={styles.root}>
      <FlatList
        {...LIST_PERFORMANCE}
        data={dishes}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.md }]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        ItemSeparatorComponent={Separator}
        refreshControl={
          <RefreshControl
            refreshing={query.isRefetching}
            onRefresh={() => {
              query.refetch();
            }}
            tintColor={colors.primary}
            colors={[colors.primary]}
            progressViewOffset={insets.top}
          />
        }
        renderItem={({ item }) => <DishCard dish={item} variant="list" onPress={() => openDish(item)} />}
        testID="ramadan-home"
      />
      {/* Keeps scrolled content from showing behind the clock and status icons. */}
      <View pointerEvents="none" style={[styles.statusBar, { height: insets.top }]} />
    </View>
  );
}

/**
 * The tab for this time of day. The app can stay open in the background for days, so coming
 * back to it looks at the clock again, but a tab someone chose stays until the meal changes.
 */
function useMealNow() {
  const [today, setToday] = useState(() => new Date());
  const [meal, setMeal] = useState<Meal>(() => mealForTime(today));
  const lastMeal = useRef(meal);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      if (state !== 'active') {
        return;
      }
      const now = new Date();
      setToday(now);
      if (mealForTime(now) !== lastMeal.current) {
        lastMeal.current = mealForTime(now);
        setMeal(lastMeal.current);
      }
    });
    return () => subscription.remove();
  }, []);

  return { meal, setMeal, today };
}

const Separator = () => <View style={{ height: spacing.md }} />;

const useStyles = makeStyles(colors => ({
  root: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxxl, flexGrow: 1 },
  statusBar: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: colors.background },
  search: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.4 },
  meals: {
    marginTop: spacing.lg,
    padding: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
  },
  meal: { flex: 1, minHeight: 52, borderRadius: radius.pill, justifyContent: 'center' },
  mealSelected: { backgroundColor: colors.ink },
  suggest: {
    marginTop: spacing.lg,
    marginBottom: spacing.md,
    minHeight: 92,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.sun,
    justifyContent: 'center',
  },
  suggestText: { flexShrink: 1 },
  hero: { marginTop: spacing.xl },
  // Lets the chips run to the screen edges, outside the padded content.
  filters: { marginHorizontal: -spacing.xl, marginBottom: spacing.lg },
  chips: { gap: spacing.sm, paddingHorizontal: spacing.xl },
  loading: { marginTop: spacing.xl },
}));
