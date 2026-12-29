import React, { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, SectionList, View } from 'react-native';
import { Dices, Globe, ShoppingBasket } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { AppText, Button, Chip, DishCard, EmptyState, ErrorState, LoadingSkeleton, Row, TextLink } from '@/components';
import { useIngredients, useMatchDishes } from '@/hooks/api';
import type { RootStackScreenProps } from '@/navigation/types';
import { myCuisines } from '@/store/interestsStore';
import { makeStyles, radius, spacing, useColors } from '@/theme';
import type { Ingredient, MatchedDish } from '@/types/api';
import { fromCuisines } from '@/utils/dishFilters';

type SectionKey = 'can_make' | 'almost';

export function IngredientResultsScreen({ navigation, route }: RootStackScreenProps<'IngredientResults'>) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const { ingredientIds, category } = route.params;
  const match = useMatchDishes(ingredientIds, category);
  const ingredients = useIngredients();

  const selected = useMemo(() => {
    const map = new Map<number, Ingredient>();
    ingredients.data?.forEach(g => g.ingredients.forEach(i => map.set(i.id, i)));
    return ingredientIds.map(id => map.get(id)).filter((i): i is Ingredient => !!i);
  }, [ingredients.data, ingredientIds]);

  const mine = myCuisines();
  const [onlyMine, setOnlyMine] = useState(true);
  const shown = (dishes: MatchedDish[] = []) => fromCuisines(dishes, onlyMine ? mine : undefined);
  const canMake = shown(match.data?.can_make);
  const almost = shown(match.data?.almost);
  // Something matches, but only from countries this person didn't pick.
  const hidden = !canMake.length && !almost.length && !!(match.data?.can_make.length || match.data?.almost.length);

  const sections = [
    { key: 'can_make' as SectionKey, title: t('ingredientResults.haveEverything'), data: canMake },
    { key: 'almost' as SectionKey, title: t('ingredientResults.missingFew'), data: almost },
  ].filter(section => section.data.length > 0);

  // Back to the finder (selections are kept in the kitchen store).
  const edit = () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('IngredientFinder'));

  const open = (dish: MatchedDish) =>
    navigation.navigate('RecipeDetail', { slug: dish.slug, name: dish.name, ownedIngredientIds: ingredientIds });

  const pickOne = () => {
    const pool = canMake.length ? canMake : almost;
    if (pool.length) {
      open(pool[Math.floor(Math.random() * pool.length)]);
    }
  };

  const header = (
    <View style={styles.header}>
      <AppText variant="h1" testID="results-count">
        {t('ingredientResults.youCanMake', { count: canMake.length })}
      </AppText>
      <Row justify="space-between" style={styles.yoursRow}>
        <AppText variant="label" color="textSecondary">
          {t('ingredientResults.yourIngredients')}
        </AppText>
        <TextLink label={t('ingredientResults.edit')} onPress={edit} testID="edit-ingredients" />
      </Row>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.chips, { flexDirection: 'row' }]}>
        {selected.map(i => (
          <Chip key={i.id} label={i.name} leading={i.icon ?? undefined} size="sm" tone="success" />
        ))}
      </ScrollView>
      {mine ? (
        <Row style={styles.filter}>
          <Chip
            label={t('filters.myCountries')}
            icon={Globe}
            selected={onlyMine}
            onPress={() => setOnlyMine(!onlyMine)}
            testID="filter-countries"
          />
        </Row>
      ) : null}
      {sections.length ? (
        <Button
          title={t('ingredientResults.pickOne')}
          icon={Dices}
          onPress={pickOne}
          style={styles.pick}
          testID="pick-one"
        />
      ) : null}
    </View>
  );

  if (match.isLoading) {
    return (
      <View style={styles.root}>
        {header}
        <LoadingSkeleton count={5} style={styles.padded} />
      </View>
    );
  }

  if (match.isError && !match.data) {
    return (
      <View style={styles.root}>
        {header}
        <ErrorState error={match.error} onRetry={() => match.refetch()} />
      </View>
    );
  }

  return (
    <SectionList
      style={styles.root}
      sections={sections}
      keyExtractor={item => String(item.id)}
      stickySectionHeadersEnabled={false}
      contentContainerStyle={styles.content}
      ListHeaderComponent={header}
      ListEmptyComponent={
        <EmptyState
          icon={ShoppingBasket}
          title={t(hidden ? 'filters.noneFromCountries' : 'ingredientResults.emptyTitle')}
          message={hidden ? undefined : t('ingredientResults.empty')}
          actionLabel={t(hidden ? 'filters.allCountries' : 'ingredientResults.backToFinder')}
          onAction={hidden ? () => setOnlyMine(false) : edit}
        />
      }
      refreshControl={
        <RefreshControl
          refreshing={match.isRefetching}
          onRefresh={() => {
            match.refetch();
          }}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
      renderSectionHeader={({ section }) => (
        <AppText variant="h2" style={styles.sectionTitle} color={section.key === 'can_make' ? 'secondary' : 'primary'}>
          {section.title} ({section.data.length})
        </AppText>
      )}
      renderItem={({ item, section }) => (
        <DishCard
          dish={item}
          variant="list"
          style={styles.card}
          onPress={() => open(item)}
          footer={<MatchFooter dish={item} complete={section.key === 'can_make'} />}
        />
      )}
      testID="ingredient-results"
    />
  );
}

/** Match bar plus either a green "have all" note or the orange missing list. */
function MatchFooter({ dish, complete }: { dish: MatchedDish; complete: boolean }) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const color = complete ? colors.secondary : colors.primary;

  return (
    <View style={styles.footer}>
      <Row gap={spacing.sm}>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${dish.match_percentage}%`, backgroundColor: color }, styles.fillLtr]} />
        </View>
        <AppText variant="caption" color="muted">
          {t('ingredientResults.match', { percent: dish.match_percentage })}
        </AppText>
      </Row>
      {complete ? (
        <AppText variant="caption" weight="semibold" color="success">
          {t('ingredientResults.haveAll')}
        </AppText>
      ) : (
        <AppText variant="caption" weight="semibold" color="primary" numberOfLines={2}>
          {t('ingredientResults.missing', {
            items: dish.missing_ingredients.map(m => m.name).join(', '),
          })}
        </AppText>
      )}
    </View>
  );
}

const useStyles = makeStyles(colors => ({
  root: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: spacing.xxxl, flexGrow: 1 },
  padded: { paddingHorizontal: spacing.xl },
  header: { paddingHorizontal: spacing.xl, paddingTop: spacing.xs, paddingBottom: spacing.sm },
  yoursRow: { marginTop: spacing.md },
  chips: { gap: spacing.xs, paddingVertical: spacing.xs },
  filter: { marginTop: spacing.sm },
  pick: { marginTop: spacing.md },
  sectionTitle: { paddingHorizontal: spacing.xl, marginTop: spacing.xl, marginBottom: spacing.md },
  card: { marginHorizontal: spacing.xl, marginBottom: spacing.md },
  footer: { marginTop: spacing.xs, gap: spacing.xxs },
  track: { flex: 1, height: 8, borderRadius: radius.sm, backgroundColor: colors.surfaceMuted, overflow: 'hidden' },
  fill: { position: 'absolute', top: 0, bottom: 0, borderRadius: radius.sm },
  fillLtr: { left: 0 },
}));
