import React from 'react';
import { FlatList, RefreshControl, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import {
  AppText,
  CategoryCard,
  CuisineGrid,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  SectionHeader,
} from '@/components';
import { useCatalogue, useCategories } from '@/hooks/api';
import type { AppTabScreenProps } from '@/navigation/types';
import { useInterestsStore } from '@/store/interestsStore';
import { makeStyles, spacing, useColors } from '@/theme';
import { fromCuisines, pickedCuisines } from '@/utils/dishFilters';
import { countMeals } from '@/utils/interests';

export function CategoriesScreen({ navigation }: AppTabScreenProps<'Categories'>) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { data, isLoading, isError, error, refetch, isRefetching } = useCategories();
  const catalogue = useCatalogue();
  const cuisines = pickedCuisines(useInterestsStore(s => s.interests));
  const all = catalogue.data ?? [];
  const mine = fromCuisines(all, cuisines);
  const others = all.filter(dish => !mine.includes(dish));
  const meals = data && cuisines.length && catalogue.data ? countMeals(data, mine) : data;
  const openCuisine = (cuisine: string) => navigation.navigate('CuisineDishes', { cuisine });

  const header = (
    <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
      <AppText variant="display" accessibilityRole="header">
        {t('categoriesScreen.title')}
      </AppText>
      <AppText variant="body" color="muted">
        {t('categoriesScreen.subtitle')}
      </AppText>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.root}>
        {header}
        <LoadingSkeleton variant="categoryCard" count={5} style={styles.list} />
      </View>
    );
  }

  if (isError && !data) {
    return (
      <View style={styles.root}>
        {header}
        <ErrorState error={error} onRetry={() => refetch()} />
      </View>
    );
  }

  return (
    <FlatList
      style={styles.root}
      data={meals}
      keyExtractor={item => String(item.id)}
      ListHeaderComponent={header}
      ListFooterComponent={
        mine.length ? (
          <View style={styles.list}>
            <SectionHeader title={t(cuisines.length ? 'categoriesScreen.myCountries' : 'home.countriesTitle')} />
            <CuisineGrid dishes={mine} onPick={openCuisine} />
            {others.length ? (
              <>
                <SectionHeader title={t('categoriesScreen.moreCountries')} />
                <CuisineGrid dishes={others} onPick={openCuisine} />
              </>
            ) : null}
          </View>
        ) : undefined
      }
      ListEmptyComponent={<EmptyState title={t('empty.generic')} />}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={() => {
            refetch();
            catalogue.refetch();
          }}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
      renderItem={({ item }) => (
        <View style={styles.item}>
          <CategoryCard
            category={item}
            onPress={() => navigation.navigate('CategoryDishes', { slug: item.slug, name: item.name })}
          />
        </View>
      )}
      testID="categories-screen"
    />
  );
}

const useStyles = makeStyles(colors => ({
  root: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl, gap: spacing.xs },
  content: { paddingBottom: spacing.xxxl },
  list: { paddingHorizontal: spacing.xl },
  item: { paddingHorizontal: spacing.xl, marginBottom: spacing.md },
}));
