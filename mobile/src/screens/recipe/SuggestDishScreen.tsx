import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { ChefHat, Clock, RefreshCw } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { trackEvent } from '@/api/endpoints/events';
import { AppText, Button, CachedImage, EmptyState, ErrorState, Icon, Plate, Row, Skeleton } from '@/components';
import { useMealDishes } from '@/hooks/api';
import type { RootStackScreenProps } from '@/navigation/types';
import { useSuggestionHistoryStore } from '@/store/suggestionHistoryStore';
import { makeStyles, radius, spacing } from '@/theme';
import { cuisineColors } from '@/utils/cuisines';
import { ofIftarType, pickSuggestion } from '@/utils/ramadan';
import { minutesLabel } from '@/utils/time';

export function SuggestDishScreen({ navigation, route }: RootStackScreenProps<'SuggestDish'>) {
  const styles = useStyles();
  const { t } = useTranslation();
  const { meal, iftarType } = route.params;
  const query = useMealDishes(meal);
  const dishes = useMemo(() => ofIftarType(query.data ?? [], iftarType), [query.data, iftarType]);
  const [dishId, setDishId] = useState<number>();
  const dish = dishes.find(({ id }) => id === dishId);

  const suggest = useCallback(() => {
    const history = useSuggestionHistoryStore.getState();
    const next = pickSuggestion(dishes, history.shownAt);
    if (next) {
      history.remember(next.id);
      setDishId(next.id);
      trackEvent('suggestion');
    }
  }, [dishes]);

  // The first one, and a new one if an update of the list removed the dish on screen.
  useEffect(() => {
    if (!dish) {
      suggest();
    }
  }, [dish, suggest]);

  if (!dish) {
    return (
      <View style={styles.root}>
        {query.isLoading || dishes.length ? (
          <View style={styles.content}>
            <Skeleton height={320} borderRadius={radius.xl} />
          </View>
        ) : query.data ? (
          <EmptyState title={t(iftarType ? 'ramadan.emptyType' : 'ramadan.empty')} />
        ) : (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        )}
      </View>
    );
  }

  const cook = () => navigation.navigate('RecipeDetail', { slug: dish.slug, name: dish.name });
  const { bg, fg } = cuisineColors(dish.cuisine);

  return (
    <View style={styles.root} testID="suggest-screen">
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Pressable onPress={cook} accessibilityRole="button" accessibilityLabel={dish.name}>
          <View style={[styles.photo, { backgroundColor: bg }]}>
            {dish.image_url ? (
              // A new view for every dish, so the last photo doesn't stay while the next one loads.
              <CachedImage key={dish.id} uri={dish.image_url} priority="high" style={styles.image} />
            ) : (
              <Plate size={200} color={fg} />
            )}
          </View>
        </Pressable>
        <AppText variant="label" color="textSecondary" align="center" style={styles.meal}>
          {t(`ramadan.${meal}`)}
          {iftarType ? ` · ${t(`ramadan.types.${iftarType}`)}` : ''}
        </AppText>
        <AppText variant="h1" align="center" accessibilityRole="header" accessibilityLiveRegion="polite">
          {dish.name}
        </AppText>
        <Row gap={spacing.sm} justify="center" style={styles.time}>
          <Icon icon={Clock} size={20} strokeWidth={2.4} />
          <AppText variant="title">
            {t('suggest.time', { time: minutesLabel(t, dish.total_time) })}
          </AppText>
        </Row>
      </ScrollView>

      <View style={styles.footer}>
        <Button title={t('suggest.cook')} icon={ChefHat} size="lg" onPress={cook} testID="suggest-cook" />
        {dishes.length > 1 ? (
          <Button
            title={t('suggest.another')}
            icon={RefreshCw}
            size="lg"
            variant="outline"
            onPress={suggest}
            testID="suggest-another"
          />
        ) : null}
      </View>
    </View>
  );
}

const useStyles = makeStyles(colors => ({
  root: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm, paddingBottom: spacing.xl, flexGrow: 1 },
  photo: { height: 320, borderRadius: radius.xl, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  image: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  meal: { marginTop: spacing.lg, marginBottom: spacing.xs },
  time: { marginTop: spacing.sm },
  footer: {
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    backgroundColor: colors.background,
  },
}));
