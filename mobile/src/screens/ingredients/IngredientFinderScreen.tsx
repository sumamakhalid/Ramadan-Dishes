import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, Info, Search, SearchX } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { AppText, Button, Chip, EmptyState, ErrorState, Icon, Input, Row, Skeleton, TextLink } from '@/components';
import { useCategories, useIngredients } from '@/hooks/api';
import type { RootStackScreenProps } from '@/navigation/types';
import { useKitchenStore } from '@/store/kitchenStore';
import { makeStyles, radius, spacing, useColors } from '@/theme';
import type { Ingredient } from '@/types/api';
import { haptics } from '@/utils/haptics';
import { INGREDIENT_ALIASES, normalizeSearch } from '@/utils/ingredientAliases';

export function IngredientFinderScreen({ navigation }: RootStackScreenProps<'IngredientFinder'>) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const ingredients = useIngredients();
  const categories = useCategories();
  const { ingredientIds, category, toggle, remove, clear, setCategory } = useKitchenStore();
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);

  const selected = useMemo(() => new Set(ingredientIds), [ingredientIds]);

  const byId = useMemo(() => {
    const map = new Map<number, Ingredient>();
    ingredients.data?.forEach(group => group.ingredients.forEach(i => map.set(i.id, i)));
    return map;
  }, [ingredients.data]);

  // Pantry staples are always assumed available, so they are never offered.
  // Without a search: common ones (plus anything already selected) unless "show all".
  const groups = useMemo(() => {
    const q = normalizeSearch(query);
    const matches = (i: Ingredient) =>
      [i.name, i.slug.replace(/-/g, ' '), ...(INGREDIENT_ALIASES[i.slug] ?? [])].some(text =>
        normalizeSearch(text).includes(q),
      );

    return (ingredients.data ?? [])
      .map(group => ({
        ...group,
        ingredients: group.ingredients.filter(i => {
          if (i.is_pantry_staple) {
            return false;
          }
          if (q) {
            return matches(i);
          }
          return showAll || i.is_common || selected.has(i.id);
        }),
      }))
      .filter(group => group.ingredients.length > 0);
  }, [ingredients.data, query, showAll, selected]);

  const onToggle = (id: number) => {
    haptics.select();
    toggle(id);
  };

  const selectedList = ingredientIds.map(id => byId.get(id)).filter((i): i is Ingredient => !!i);
  const count = selectedList.length;
  const row = 'row';

  return (
    <View style={styles.root} testID="ingredient-finder">
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <AppText variant="body" color="textSecondary">
          {t('ingredientFinder.subtitle')}
        </AppText>

        <View style={styles.search}>
          <Input
            icon={Search}
            value={query}
            onChangeText={setQuery}
            placeholder={t('ingredientFinder.searchPlaceholder')}
            returnKeyType="search"
            autoCorrect={false}
            testID="ingredient-search"
          />
        </View>

        {/* Selected */}
        {count > 0 ? (
          <View style={styles.selected}>
            <Row justify="space-between">
              <AppText variant="label" color="textSecondary">
                {t('ingredientFinder.selected')} ({count})
              </AppText>
              <TextLink label={t('ingredientFinder.clearAll')} onPress={clear} testID="clear-all" />
            </Row>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={[styles.chipRow, { flexDirection: row }]}>
              {selectedList.map(i => (
                <Chip
                  key={i.id}
                  label={i.name}
                  leading={i.icon ?? undefined}
                  selected
                  onRemove={() => remove(i.id)}
                  testID={`selected-${i.slug}`}
                />
              ))}
            </ScrollView>
          </View>
        ) : (
          <AppText variant="caption" color="muted" style={styles.hint}>
            {t('ingredientFinder.nothingSelected')}
          </AppText>
        )}

        {/* Category filter */}
        <AppText variant="label" style={styles.sectionLabel}>
          {t('ingredientFinder.filterByCategory')}
        </AppText>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[styles.chipRow, { flexDirection: row }]}>
          <Chip
            label={t('ingredientFinder.anyCategory')}
            selected={!category}
            onPress={() => setCategory(undefined)}
            testID="cat-any"
          />
          {categories.data?.map(c => (
            <Chip
              key={c.id}
              label={c.name}
              selected={category === c.slug}
              onPress={() => setCategory(c.slug)}
              testID={`cat-${c.slug}`}
            />
          ))}
        </ScrollView>

        <Row gap={spacing.xs} align="flex-start" style={styles.pantry}>
          <Icon icon={Info} size={16} color={colors.secondary} />
          <AppText variant="caption" color="secondary" style={styles.flex}>
            {t('ingredientFinder.pantryNote')}
          </AppText>
        </Row>

        {/* Grid */}
        {ingredients.isLoading ? (
          <View style={[styles.grid, { flexDirection: row }]}>
            {Array.from({ length: 9 }).map((_, i) => (
              <Skeleton key={i} width="31%" height={104} borderRadius={radius.card} />
            ))}
          </View>
        ) : ingredients.isError && !ingredients.data ? (
          <ErrorState error={ingredients.error} onRetry={() => ingredients.refetch()} />
        ) : groups.length === 0 ? (
          <EmptyState icon={SearchX} title={t('ingredientFinder.noResults')} />
        ) : (
          groups.map(group => (
            <View key={group.key}>
              <AppText variant="h3" style={styles.groupTitle}>
                {t(`ingredientGroups.${group.key}`)}
              </AppText>
              <View style={[styles.grid, { flexDirection: row }]}>
                {group.ingredients.map(i => (
                  <IngredientTile
                    key={i.id}
                    ingredient={i}
                    selected={selected.has(i.id)}
                    onPress={() => onToggle(i.id)}
                  />
                ))}
              </View>
            </View>
          ))
        )}

        {!query && !ingredients.isLoading && !!ingredients.data ? (
          <View style={styles.showAll}>
            <TextLink
              label={showAll ? t('ingredientFinder.showCommon') : t('ingredientFinder.showAll')}
              onPress={() => setShowAll(v => !v)}
              testID="show-all"
            />
          </View>
        ) : null}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.md) + spacing.sm }]}>
        <Button
          title={count ? t('ingredientFinder.findDishesCount', { count }) : t('ingredientFinder.findDishes')}
          disabled={count === 0}
          onPress={() => navigation.navigate('IngredientResults', { ingredientIds, category })}
          testID="find-dishes"
        />
      </View>
    </View>
  );
}

function IngredientTile({
  ingredient,
  selected,
  onPress,
}: {
  ingredient: Ingredient;
  selected: boolean;
  onPress: () => void;
}) {
  const styles = useStyles();
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={ingredient.name}
      style={({ pressed }) => [styles.tile, selected && styles.tileSelected, pressed && styles.pressed]}
      testID={`tile-${ingredient.slug}`}>
      {selected ? (
        <View style={[styles.check, { right: spacing.sm }]}>
          <Icon icon={Check} size={13} color={colors.white} strokeWidth={3} />
        </View>
      ) : null}
      <AppText style={styles.tileIcon} align="center">
        {ingredient.icon ?? '🍽️'}
      </AppText>
      <AppText
        variant="caption"
        weight={selected ? 'bold' : 'medium'}
        align="center"
        numberOfLines={2}
        color={selected ? 'onLime' : 'text'}>
        {ingredient.name}
      </AppText>
    </Pressable>
  );
}

const useStyles = makeStyles(colors => ({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.xs, paddingBottom: spacing.xxxl },
  search: { marginTop: spacing.md },
  selected: { marginTop: spacing.lg, gap: spacing.sm },
  hint: { marginTop: spacing.md },
  chipRow: { gap: spacing.sm, paddingVertical: spacing.xs },
  sectionLabel: { marginTop: spacing.lg, marginBottom: spacing.xs },
  pantry: {
    marginTop: spacing.md,
    backgroundColor: colors.secondaryLight,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  groupTitle: { marginTop: spacing.xl, marginBottom: spacing.sm },
  grid: { flexWrap: 'wrap', gap: spacing.sm },
  tile: {
    width: '31.5%',
    minHeight: 104,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xs,
  },
  tileSelected: { backgroundColor: colors.lime },
  pressed: { opacity: 0.85 },
  tileIcon: { fontSize: 32, lineHeight: 42 },
  check: {
    position: 'absolute',
    top: spacing.sm,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.onLime,
    alignItems: 'center',
    justifyContent: 'center',
  },
  showAll: { alignItems: 'center', marginTop: spacing.xl },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    backgroundColor: colors.background,
  },
}));
