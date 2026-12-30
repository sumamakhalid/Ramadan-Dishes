import React from 'react';
import { FlatList, RefreshControl } from 'react-native';
import { useTranslation } from 'react-i18next';
import { DishCard, EmptyState, ErrorState, LoadingSkeleton } from '@/components';
import { useMealDishes } from '@/hooks/api';
import type { RootStackScreenProps } from '@/navigation/types';
import { makeStyles, spacing, useColors } from '@/theme';
import { LIST_PERFORMANCE } from '@/utils/listPerformance';

/** Every sehri or iftar dish, opened from Explore. */
export function MealDishesScreen({ navigation, route }: RootStackScreenProps<'MealDishes'>) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const query = useMealDishes(route.params.meal);

  const empty = query.isLoading ? (
    <LoadingSkeleton variant="dishGrid" count={6} />
  ) : query.data ? (
    <EmptyState title={t('ramadan.empty')} />
  ) : (
    <ErrorState error={query.error} onRetry={() => query.refetch()} />
  );

  return (
    <FlatList
      {...LIST_PERFORMANCE}
      style={styles.root}
      data={query.data}
      numColumns={2}
      keyExtractor={item => String(item.id)}
      columnWrapperStyle={styles.column}
      contentContainerStyle={styles.content}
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
      testID="meal-dishes"
    />
  );
}

const useStyles = makeStyles(colors => ({
  root: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm, paddingBottom: spacing.xxxl, flexGrow: 1 },
  column: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xxl },
  card: { width: '48%' },
}));
