import React, { useMemo } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Heart } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { AppText, DishCard, EmptyState, ErrorState, Icon, LoadingSkeleton } from '@/components';
import { useFavorites, useToggleFavorite } from '@/hooks/api';
import type { AppTabScreenProps } from '@/navigation/types';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { HIT_SLOP, makeStyles, spacing, useColors } from '@/theme';
import type { DishListItem } from '@/types/api';
import { LIST_PERFORMANCE } from '@/utils/listPerformance';

export function FavoritesScreen({ navigation }: AppTabScreenProps<'Favorites'>) {
  const styles = useStyles();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const status = useAuthStore(s => s.status);

  const header = (
    <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
      <AppText variant="display" accessibilityRole="header">
        {t('favorites.title')}
      </AppText>
    </View>
  );

  if (status !== 'authenticated') {
    return (
      <View style={styles.root}>
        {header}
        <EmptyState
          icon={Heart}
          title={t('favorites.guestTitle')}
          message={t('favorites.guestSubtitle')}
          actionLabel={t('auth.login')}
          onAction={() => useAuthStore.getState().leaveGuestMode()}
          secondaryActionLabel={t('auth.signUp')}
          onSecondaryAction={() => {
            useAuthStore.getState().leaveGuestMode();
            setTimeout(() => navigation.navigate('SignUp'), 50);
          }}
        />
      </View>
    );
  }

  return <FavoritesList header={header} navigation={navigation} />;
}

function FavoritesList({
  header,
  navigation,
}: {
  header: React.ReactElement;
  navigation: AppTabScreenProps<'Favorites'>['navigation'];
}) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const query = useFavorites();
  const { toggle } = useToggleFavorite();
  const dishes = useMemo(() => query.data?.pages.flatMap(p => p.items) ?? [], [query.data]);

  // Optimistic remove (handled by the mutation) + a toast to put it back.
  const remove = (dish: DishListItem) => {
    toggle(dish.id, true);
    toast.withAction(t('favorites.removedUndo', { name: dish.name }), {
      label: t('favorites.undo'),
      onPress: () => toggle(dish.id, false),
    });
  };

  let empty: React.ReactElement;
  if (query.isLoading) {
    empty = <LoadingSkeleton variant="dishGrid" count={6} style={styles.padded} />;
  } else if (query.isError) {
    empty = <ErrorState error={query.error} onRetry={() => query.refetch()} />;
  } else {
    empty = (
      <EmptyState
        icon={Heart}
        title={t('favorites.empty')}
        actionLabel={t('favorites.surprise')}
        onAction={() => navigation.navigate('RandomDish')}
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
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      columnWrapperStyle={styles.column}
      contentContainerStyle={styles.content}
      onEndReachedThreshold={0.4}
      onEndReached={() => query.hasNextPage && !query.isFetchingNextPage && query.fetchNextPage()}
      ListFooterComponent={
        query.isFetchingNextPage ? <ActivityIndicator color={colors.primary} style={styles.footer} /> : undefined
      }
      refreshControl={
        <RefreshControl
          refreshing={query.isRefetching && !query.isFetchingNextPage}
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
          heart={
            <Pressable
              onPress={() => remove(item)}
              hitSlop={HIT_SLOP}
              accessibilityRole="button"
              accessibilityLabel={t('recipe.removeFromFavorites')}
              style={styles.heart}
              testID={`unfavorite-${item.slug}`}>
              <Icon icon={Heart} size={19} color={colors.primary} fill={colors.primary} />
            </Pressable>
          }
        />
      )}
      testID="favorites-list"
    />
  );
}

const useStyles = makeStyles(colors => ({
  root: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl },
  content: { paddingBottom: spacing.xxxl, flexGrow: 1 },
  padded: { paddingHorizontal: spacing.xl },
  column: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.xxl,
  },
  card: { width: '48%' },
  heart: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.floatingSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: { marginVertical: spacing.lg },
}));
