import React from 'react';
import { FlatList, RefreshControl, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { AppText, CategoryCard, CuisineGrid, ErrorState, LoadingSkeleton, SectionHeader } from '@/components';
import { useCatalogue, useMealDishes } from '@/hooks/api';
import type { AppTabScreenProps } from '@/navigation/types';
import { useInterestsStore } from '@/store/interestsStore';
import { makeStyles, spacing, useColors } from '@/theme';
import { fromCuisines, pickedCuisines } from '@/utils/dishFilters';

export function CategoriesScreen({ navigation }: AppTabScreenProps<'Categories'>) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const sehri = useMealDishes('sehri');
  const iftar = useMealDishes('iftar');
  const catalogue = useCatalogue();
  const cuisines = pickedCuisines(useInterestsStore(s => s.interests));
  const all = catalogue.data ?? [];
  const mine = fromCuisines(all, cuisines);
  const others = all.filter(dish => !mine.includes(dish));
  const failed = [sehri, iftar].find(query => !query.data && query.isError);
  const meals = [
    { meal: 'sehri', dishes: sehri.data ?? [] },
    { meal: 'iftar', dishes: iftar.data ?? [] },
  ] as const;
  const refetch = () => {
    sehri.refetch();
    iftar.refetch();
    catalogue.refetch();
  };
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

  if (failed) {
    return (
      <View style={styles.root}>
        {header}
        <ErrorState error={failed.error} onRetry={refetch} />
      </View>
    );
  }

  if (!sehri.data || !iftar.data) {
    return (
      <View style={styles.root}>
        {header}
        <LoadingSkeleton variant="categoryCard" count={2} style={styles.list} />
      </View>
    );
  }

  return (
    <FlatList
      style={styles.root}
      data={meals}
      keyExtractor={item => item.meal}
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
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={sehri.isRefetching || iftar.isRefetching}
          onRefresh={refetch}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
      renderItem={({ item }) => (
        <View style={styles.item}>
          <CategoryCard
            category={{
              slug: item.meal,
              name: t(`ramadan.${item.meal}`),
              image_url: item.dishes[0]?.image_url ?? null,
              dish_count: item.dishes.length,
            }}
            onPress={() => navigation.navigate('MealDishes', { meal: item.meal })}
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
