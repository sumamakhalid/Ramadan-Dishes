import React, { useMemo, useState } from 'react';
import { FlatList, RefreshControl, View } from 'react-native';
import { Dices } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Button, DishCard, EmptyState, ErrorState, FilterChips, LoadingSkeleton } from '@/components';
import { useCatalogue } from '@/hooks/api';
import type { RootStackScreenProps } from '@/navigation/types';
import { isVegetarian } from '@/store/aboutYouStore';
import { myCuisines } from '@/store/interestsStore';
import { makeStyles, spacing, useColors } from '@/theme';
import type { DishFilters } from '@/types/api';
import { filterDishes } from '@/utils/dishFilters';
import { LIST_PERFORMANCE } from '@/utils/listPerformance';

export function CategoryDishesScreen({ navigation, route }: RootStackScreenProps<'CategoryDishes'>) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const { slug, name, unfiltered } = route.params;
  const [filters, setFilters] = useState<DishFilters>(() =>
    unfiltered ? {} : { vegetarian: isVegetarian(), cuisines: myCuisines() },
  );
  const query = useCatalogue();

  const dishes = useMemo(() => filterDishes(query.data ?? [], filters, slug), [query.data, filters, slug]);

  const header = (
    <View style={styles.header}>
      {/* The server picks random dishes by category, and drinks are not one. */}
      {slug === 'drinks' ? null : (
        <Button
          title={t('categoryDishes.randomFromCategory')}
          icon={Dices}
          onPress={() => navigation.navigate('RandomDish', { category: slug, categoryName: name, ...filters })}
          testID="random-from-category"
        />
      )}
      <View style={styles.filters}>
        <FilterChips value={filters} onChange={setFilters} showAll />
      </View>
    </View>
  );

  let empty: React.ReactElement;
  if (query.isLoading) {
    empty = <LoadingSkeleton variant="dishGrid" count={6} />;
  } else if (query.isError && !query.data) {
    empty = <ErrorState error={query.error} onRetry={() => query.refetch()} />;
  } else {
    empty = (
      <EmptyState
        title={t('categoryDishes.empty')}
        actionLabel={
          filters.vegetarian || filters.maxTime || filters.cuisines ? t('randomDish.clearFilters') : undefined
        }
        onAction={() => setFilters({})}
      />
    );
  }

  return (
    <FlatList
      {...LIST_PERFORMANCE}
      style={styles.root}
      data={dishes}
      numColumns={2}
      keyExtractor={item => String(item.id)}
      columnWrapperStyle={styles.column}
      contentContainerStyle={styles.content}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      refreshControl={
        <RefreshControl
          refreshing={query.isRefetching}
          onRefresh={() => {
            query.refetch();
          }}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
      renderItem={({ item }) => (
        <DishCard
          dish={item}
          style={styles.card}
          onPress={() => navigation.navigate('RecipeDetail', { slug: item.slug, name: item.name })}
        />
      )}
      testID="category-dishes"
    />
  );
}

const useStyles = makeStyles(colors => ({
  root: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxxl, flexGrow: 1 },
  header: { paddingTop: spacing.sm, paddingBottom: spacing.lg, gap: spacing.md },
  filters: { marginTop: spacing.xs },
  column: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xxl },
  card: { width: '48%' },
}));
