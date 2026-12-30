import React from 'react';
import { FlatList, RefreshControl, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { AppText, CategoryCard, CuisineGrid, ErrorState, LoadingSkeleton, SectionHeader } from '@/components';
import { useCatalogue, useMealDishes } from '@/hooks/api';
import type { AppTabScreenProps } from '@/navigation/types';
import { useInterestsStore } from '@/store/interestsStore';
import { makeStyles, spacing, useColors } from '@/theme';
import { filterDishes, fromCuisines, pickedCuisines } from '@/utils/dishFilters';

/** Cards below Sehri and Iftar, each opening its own list. */
const KINDS = ['sweet-dish', 'drinks'] as const;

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
  const cards = [
    ...(
      [
        { slug: 'sehri', dishes: sehri.data ?? [] },
        { slug: 'iftar', dishes: iftar.data ?? [] },
      ] as const
    ).map(({ slug, dishes }) => ({
      slug: slug as string,
      name: t(`ramadan.${slug}`),
      dishes,
      open: () => navigation.navigate('MealDishes', { meal: slug }),
    })),
    ...KINDS.map(slug => {
      const name = t(`categories.${slug}`);
      return {
        slug,
        name,
        dishes: filterDishes(all, {}, slug),
        open: () => navigation.navigate('CategoryDishes', { slug, name, unfiltered: true }),
      };
    }).filter(({ dishes }) => dishes.length),
  ];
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
        <LoadingSkeleton variant="categoryCard" count={4} style={styles.list} />
      </View>
    );
  }

  return (
    <FlatList
      style={styles.root}
      data={cards}
      keyExtractor={item => item.slug}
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
          refreshing={sehri.isRefetching || iftar.isRefetching || catalogue.isRefetching}
          onRefresh={refetch}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
      renderItem={({ item }) => (
        <View style={styles.item}>
          <CategoryCard
            category={{
              slug: item.slug,
              name: item.name,
              image_url: item.dishes[0]?.image_url ?? null,
              dish_count: item.dishes.length,
            }}
            onPress={item.open}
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
