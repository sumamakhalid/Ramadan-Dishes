import React, { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, ScrollView, View } from 'react-native';
import { Clock, Search, SearchX, X } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import {
  AppText,
  Chip,
  DishCard,
  EmptyState,
  ErrorState,
  Icon,
  Input,
  LoadingSkeleton,
  Row,
  SectionHeader,
} from '@/components';
import { usePopularForMe, useSearchDishes } from '@/hooks/api';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import type { RootStackScreenProps } from '@/navigation/types';
import { useRecentSearchesStore } from '@/store/recentSearchesStore';
import { HIT_SLOP, makeStyles, spacing, useColors } from '@/theme';
import type { DishListItem } from '@/types/api';
import { normalizeDishQuery } from '@/utils/dishAliases';
import { LIST_PERFORMANCE } from '@/utils/listPerformance';

const MIN_CHARS = 2;

export function SearchScreen({ navigation, route }: RootStackScreenProps<'Search'>) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const [text, setText] = useState(route.params?.query ?? '');
  const debounced = useDebouncedValue(text.trim(), 400);
  const query = debounced.length >= MIN_CHARS ? normalizeDishQuery(debounced) : '';
  const search = useSearchDishes(query);
  const results = useMemo(() => search.data?.pages.flatMap(p => p.items) ?? [], [search.data]);
  const recent = useRecentSearchesStore();
  const popular = usePopularForMe();

  const open = (dish: DishListItem) => {
    recent.add(text);
    navigation.navigate('RecipeDetail', { slug: dish.slug, name: dish.name });
  };

  const searchBox = (
    <View style={styles.searchBox}>
      <Row gap={spacing.sm}>
        <View style={styles.flex}>
          <Input
            icon={Search}
            value={text}
            onChangeText={setText}
            placeholder={t('search.placeholder')}
            autoFocus
            returnKeyType="search"
            autoCorrect={false}
            onSubmitEditing={() => recent.add(text)}
            testID="search-input"
          />
        </View>
        {text ? (
          <Pressable
            onPress={() => setText('')}
            hitSlop={HIT_SLOP}
            accessibilityRole="button"
            accessibilityLabel={t('search.clear')}
            style={styles.clear}
            testID="search-clear">
            <Icon icon={X} size={18} color={colors.textSecondary} />
          </Pressable>
        ) : null}
      </Row>
      {text.trim().length > 0 && text.trim().length < MIN_CHARS ? (
        <AppText variant="caption" color="muted" style={styles.hint}>
          {t('validation.minSearch')}
        </AppText>
      ) : null}
    </View>
  );

  // Before searching: recent searches and popular dishes.
  if (!query) {
    return (
      <ScrollView style={styles.root} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {searchBox}
        {recent.items.length ? (
          <>
            <SectionHeader title={t('search.recent')} actionLabel={t('search.clearAll')} onAction={recent.clear} />
            {recent.items.map(item => (
              <Row key={item} justify="space-between" style={styles.recentRow}>
                <Pressable
                  onPress={() => setText(item)}
                  style={styles.flex}
                  accessibilityRole="button"
                  testID={`recent-${item}`}>
                  <Row gap={spacing.sm}>
                    <Icon icon={Clock} size={16} color={colors.muted} />
                    <AppText variant="body">{item}</AppText>
                  </Row>
                </Pressable>
                <Pressable
                  onPress={() => recent.remove(item)}
                  hitSlop={HIT_SLOP}
                  accessibilityRole="button"
                  accessibilityLabel={t('search.remove', { query: item })}>
                  <Icon icon={X} size={16} color={colors.muted} />
                </Pressable>
              </Row>
            ))}
          </>
        ) : (
          <AppText variant="body" color="muted" style={styles.hint}>
            {t('search.hint')}
          </AppText>
        )}

        <SectionHeader title={t('search.popular')} />
        <View style={[styles.chips, { flexDirection: 'row' }]}>
          {popular.data?.slice(0, 10).map(dish => (
            <Chip
              key={dish.id}
              label={dish.name}
              onPress={() => navigation.navigate('RecipeDetail', { slug: dish.slug, name: dish.name })}
            />
          ))}
        </View>
      </ScrollView>
    );
  }

  let empty: React.ReactElement;
  if (search.isLoading) {
    empty = <LoadingSkeleton count={5} />;
  } else if (search.isError) {
    empty = <ErrorState error={search.error} onRetry={() => search.refetch()} />;
  } else {
    empty = (
      <EmptyState
        icon={SearchX}
        title={t('search.noResults', { query: debounced })}
        message={t('search.tryKitchen')}
        actionLabel={t('home.kitchenTitle')}
        onAction={() => navigation.navigate('IngredientFinder')}
      />
    );
  }

  return (
    <FlatList
      {...LIST_PERFORMANCE}
      style={styles.root}
      data={results}
      keyExtractor={item => String(item.id)}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      ListHeaderComponent={searchBox}
      ListEmptyComponent={empty}
      ItemSeparatorComponent={Separator}
      onEndReachedThreshold={0.4}
      onEndReached={() => search.hasNextPage && !search.isFetchingNextPage && search.fetchNextPage()}
      ListFooterComponent={
        search.isFetchingNextPage ? <ActivityIndicator color={colors.primary} style={styles.footer} /> : undefined
      }
      renderItem={({ item }) => <DishCard dish={item} variant="list" onPress={() => open(item)} />}
      testID="search-results"
    />
  );
}

const Separator = () => <View style={{ height: spacing.md }} />;

const useStyles = makeStyles(colors => ({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxxl, flexGrow: 1 },
  searchBox: { paddingTop: spacing.xs, paddingBottom: spacing.md },
  clear: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: { marginTop: spacing.sm },
  recentRow: { minHeight: 48 },
  chips: { flexWrap: 'wrap', gap: spacing.sm },
  footer: { marginVertical: spacing.lg },
}));
