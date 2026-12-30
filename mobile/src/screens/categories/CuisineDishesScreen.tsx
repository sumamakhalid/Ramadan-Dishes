import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import {
  AppText,
  DishCard,
  EmptyState,
  ErrorState,
  FilterChips,
  Icon,
  LoadingSkeleton,
  Plate,
  StatusBarIcons,
} from '@/components';
import { useCatalogue } from '@/hooks/api';
import type { RootStackScreenProps } from '@/navigation/types';
import { isVegetarian } from '@/store/aboutYouStore';
import { HIT_SLOP, makeStyles, radius, spacing, useColors } from '@/theme';
import type { DishFilters } from '@/types/api';
import { cuisineColors, CUISINES } from '@/utils/cuisines';
import { LIST_PERFORMANCE } from '@/utils/listPerformance';

/** All dishes of one country, most popular first. They come from the catalogue Home already loaded. */
export function CuisineDishesScreen({ navigation, route }: RootStackScreenProps<'CuisineDishes'>) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { cuisine } = route.params;
  const { bg, fg } = cuisineColors(cuisine);
  const catalogue = useCatalogue();
  const [filters, setFilters] = useState<DishFilters>(() => ({ vegetarian: isVegetarian() }));

  const all = useMemo(() => (catalogue.data ?? []).filter(dish => dish.cuisine === cuisine), [catalogue.data, cuisine]);
  const dishes = useMemo(
    () =>
      all.filter(
        dish => (!filters.vegetarian || dish.is_vegetarian) && (!filters.maxTime || dish.total_time <= filters.maxTime),
      ),
    [all, filters],
  );
  const filtered = !!filters.vegetarian || !!filters.maxTime;

  const header = (
    <View style={styles.header}>
      <View style={[styles.block, { backgroundColor: bg, paddingTop: insets.top + spacing.sm }]}>
        <Plate
          uri={all.find(dish => dish.image_url)?.image_url}
          size={210}
          color={fg}
          style={[styles.plate, { top: insets.top + spacing.sm }]}
        />
        <Pressable
          onPress={() => navigation.goBack()}
          hitSlop={HIT_SLOP}
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
          style={styles.back}
          testID="cuisine-back">
          <Icon icon={ArrowLeft} directional size={24} color={fg} strokeWidth={2.5} />
        </Pressable>
        <View style={styles.title}>
          <AppText
            variant="display"
            style={{ color: fg }}
            accessibilityRole="header"
            adjustsFontSizeToFit
            numberOfLines={2}>
            {t(`interests.options.${cuisine}`)}
          </AppText>
          <AppText variant="label" style={{ color: fg }}>
            {`${CUISINES[cuisine]?.flag ?? ''} ${t('common.dishes', { count: all.length })}`.trim()}
          </AppText>
        </View>
      </View>
      <FilterChips value={filters} onChange={setFilters} showAll oneCountry />
    </View>
  );

  const empty = catalogue.isLoading ? (
    <LoadingSkeleton variant="dishGrid" count={6} />
  ) : catalogue.isError && !catalogue.data ? (
    <ErrorState error={catalogue.error} onRetry={() => catalogue.refetch()} />
  ) : (
    <EmptyState
      title={t('cuisineDishes.empty')}
      actionLabel={filtered ? t('randomDish.clearFilters') : undefined}
      onAction={() => setFilters({})}
    />
  );

  return (
    <View style={styles.root}>
      <StatusBarIcons on={fg} />
      <FlatList
        {...LIST_PERFORMANCE}
        data={dishes}
        numColumns={2}
        keyExtractor={item => String(item.id)}
        columnWrapperStyle={styles.column}
        contentContainerStyle={styles.content}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        refreshControl={
          <RefreshControl
            refreshing={catalogue.isRefetching}
            onRefresh={() => {
              catalogue.refetch();
            }}
            tintColor={fg}
            colors={[colors.primary]}
            progressViewOffset={insets.top}
          />
        }
        renderItem={({ item }) => (
          <DishCard
            dish={item}
            style={styles.card}
            onPress={() => navigation.navigate('RecipeDetail', { slug: item.slug, name: item.name })}
          />
        )}
        testID="cuisine-dishes"
      />
      {/* Keeps scrolled content from showing behind the clock and status icons. */}
      <View pointerEvents="none" style={[styles.statusBar, { height: insets.top, backgroundColor: bg }]} />
    </View>
  );
}

const useStyles = makeStyles(colors => ({
  root: { flex: 1, backgroundColor: colors.background },
  statusBar: { position: 'absolute', top: 0, left: 0, right: 0 },
  content: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxxl, flexGrow: 1 },
  header: { gap: spacing.lg, paddingBottom: spacing.xl },
  block: {
    marginHorizontal: -spacing.xl,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
    minHeight: 250,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    overflow: 'hidden',
    justifyContent: 'space-between',
  },
  plate: { position: 'absolute', right: -54 },
  back: { alignSelf: 'flex-start', width: 44, height: 44, justifyContent: 'center' },
  title: { alignSelf: 'flex-start', width: '62%', gap: spacing.sm },
  column: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xxl },
  card: { width: '48%' },
}));
