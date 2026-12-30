import React, { useCallback, useEffect, useLayoutEffect, useMemo } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { ASSISTANT_ENABLED } from '@/config/env';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChefHat, Dices, Refrigerator, Search } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import {
  AppText,
  CategoryCard,
  CuisineGrid,
  DishCard,
  ErrorState,
  Icon,
  LoadingSkeleton,
  Row,
  SectionHeader,
  Skeleton,
  useDirection,
} from '@/components';
import { useCatalogue, useCategories, useDishesForMe, useMyDishes, usePopularForMe, useRamadanTabs } from '@/hooks/api';
import type { AppTabScreenProps } from '@/navigation/types';
import { useAboutYouStore } from '@/store/aboutYouStore';
import { useAuthStore } from '@/store/authStore';
import { useInterestsStore } from '@/store/interestsStore';
import { usePersonalDetailsStore } from '@/store/personalDetailsStore';
import { usePreparedStore } from '@/store/preparedStore';
import { makeStyles, radius, spacing, useColors } from '@/theme';
import type { DishListItem } from '@/types/api';
import { fromCuisines, pickedCuisines } from '@/utils/dishFilters';
import { countMeals } from '@/utils/interests';
import { recommendDishes } from '@/utils/recommendations';
import { ActionTile } from './ActionTile';
import { HeroCard } from './HeroCard';
import { MakingDishesCard } from './MakingDishesCard';
import { PreparingDishes } from './PreparingDishes';
import { RamadanHome } from './RamadanHome';

/** Sehri and Iftar during Ramadan, the normal home when the admin switches that off. */
export function HomeScreen(props: AppTabScreenProps<'Home'>) {
  return useRamadanTabs() ? <RamadanHome {...props} /> : <NormalHome {...props} />;
}

function NormalHome({ navigation }: AppTabScreenProps<'Home'>) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { isRTL } = useDirection();
  const user = useAuthStore(s => s.user);
  const loggedIn = useAuthStore(s => s.status === 'authenticated');
  const categories = useCategories();
  const popular = usePopularForMe();
  const catalogue = useCatalogue();
  const saved = useMyDishes();
  const dishesForMe = useDishesForMe();
  const { tasteKey, settledFor } = dishesForMe;
  // New answers: wait for their dishes first, once.
  const preparedFor = usePreparedStore(s => s.preparedFor);
  const preparing = tasteKey !== null && preparedFor !== tasteKey;
  const openHome = useCallback(() => {
    if (tasteKey) {
      usePreparedStore.getState().finish(tasteKey);
    }
  }, [tasteKey]);
  useLayoutEffect(() => usePreparedStore.getState().setPreparing(preparing), [preparing]);
  useEffect(() => () => usePreparedStore.getState().setPreparing(false), []);
  useEffect(() => {
    if (preparing && settledFor === tasteKey) {
      openHome();
    }
  }, [preparing, settledFor, tasteKey, openHome]);
  const interests = useInterestsStore(s => s.interests);
  const aboutYou = useAboutYouStore(s => s.answers);
  const forYou = useMemo(
    () => recommendDishes(catalogue.data ?? [], interests, aboutYou),
    [catalogue.data, interests, aboutYou],
  );
  // Someone who picked countries sees only those here; Explore has the others.
  const cuisines = useMemo(() => pickedCuisines(interests), [interests]);
  const myDishes = useMemo(() => fromCuisines(catalogue.data ?? [], cuisines), [catalogue.data, cuisines]);
  const meals = cuisines.length && catalogue.data ? countMeals(categories.data ?? [], myDishes) : categories.data ?? [];
  const popularDishes = popular.data?.filter(dish => !forYou.some(({ id }) => id === dish.id)).slice(0, 10);

  const refreshing = (categories.isRefetching || popular.isRefetching) && !categories.isLoading;
  const onRefresh = useCallback(() => {
    categories.refetch();
    popular.refetch();
    catalogue.refetch();
    if (loggedIn) {
      saved.refetch();
    }
  }, [categories, popular, catalogue, saved, loggedIn]);

  const givenName = usePersonalDetailsStore(s => s.details.name);
  const firstName = (user?.name || givenName).split(' ')[0];

  // The best match opens the page; without answers it is today's most popular dish.
  const suggested = forYou.length > 0;
  const hero = suggested ? forYou[0] : popularDishes?.[0];
  const openDish = (dish: DishListItem) => navigation.navigate('RecipeDetail', { slug: dish.slug, name: dish.name });

  const dishRow = (dishes: DishListItem[] | undefined, testID: string) => (
    <FlatList
      horizontal
      // In Urdu the row starts at the right and scrolls to the left.
      inverted={isRTL}
      data={dishes?.filter(dish => dish.id !== hero?.id)}
      keyExtractor={item => String(item.id)}
      style={styles.row}
      contentContainerStyle={styles.rowContent}
      showsHorizontalScrollIndicator={false}
      ItemSeparatorComponent={Separator}
      testID={testID}
      renderItem={({ item }) => <DishCard dish={item} variant="horizontal" onPress={() => openDish(item)} />}
    />
  );

  if (preparing) {
    return <PreparingDishes {...dishesForMe.progress} onLeave={openHome} />;
  }

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.root}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.lg }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
            progressViewOffset={insets.top}
          />
        }
        testID="home-screen">
        <Row gap={spacing.lg} align="flex-start">
          <View style={styles.flex}>
            <AppText variant="display" numberOfLines={2} adjustsFontSizeToFit accessibilityRole="header">
              {firstName ? t('home.greeting', { name: firstName }) : t('home.greetingGuest')}
            </AppText>
            <AppText variant="body" color="muted" style={styles.subtitle}>
              {t('home.subtitle')}
            </AppText>
          </View>
          <Pressable
            onPress={() => navigation.navigate('Search')}
            accessibilityRole="button"
            accessibilityLabel={t('home.search')}
            style={({ pressed }) => [styles.search, pressed && styles.pressed]}
            testID="home-search">
            <Icon icon={Search} size={23} strokeWidth={2.5} />
          </Pressable>
        </Row>

        <View style={styles.hero}>
          {hero ? (
            <HeroCard
              dish={hero}
              note={t(suggested ? 'home.pickedForYou' : 'home.popularTitle')}
              onPress={() => openDish(hero)}
            />
          ) : popular.isLoading || dishesForMe.making ? (
            <Skeleton height={268} borderRadius={radius.xl} />
          ) : null}
        </View>
        <MakingDishesCard making={dishesForMe.making} error={dishesForMe.error} onRetry={dishesForMe.retry} />

        <Row gap={spacing.md} align="stretch">
          <ActionTile
            icon={Refrigerator}
            title={t('home.kitchenTitle')}
            subtitle={t('home.kitchenSubtitle')}
            bg={colors.lime}
            fg={colors.onLime}
            onPress={() => navigation.navigate('IngredientFinder')}
            testID="home-kitchen"
          />
          <ActionTile
            icon={Dices}
            title={t('home.surpriseTitle')}
            subtitle={t('home.surpriseSubtitle')}
            bg={colors.pink}
            fg={colors.onPink}
            onPress={() => navigation.navigate('RandomDish')}
            testID="home-surprise"
          />
        </Row>
        {ASSISTANT_ENABLED ? (
          <ActionTile
            icon={ChefHat}
            title={t('home.assistantTitle')}
            subtitle={t('home.assistantSubtitle')}
            bg={colors.lilac}
            fg={colors.onLilac}
            onPress={() => navigation.navigate('Assistant')}
            style={styles.assistant}
            testID="home-assistant"
          />
        ) : null}

        {/* For you: hidden until someone has told the app what they like. */}
        {forYou.length > 1 ? (
          <>
            <SectionHeader
              title={t('home.forYouTitle')}
              actionLabel={t('home.forYouChange')}
              onAction={() => navigation.navigate('EditInterests')}
            />
            {dishRow(forYou, 'home-for-you')}
          </>
        ) : null}

        {saved.data?.length ? (
          <>
            <SectionHeader title={t('home.savedRecipesTitle')} />
            {dishRow(saved.data, 'home-saved-recipes')}
          </>
        ) : null}

        {myDishes.length ? (
          <>
            <SectionHeader
              title={t('home.countriesTitle')}
              actionLabel={cuisines.length ? t('common.seeAll') : undefined}
              onAction={() => navigation.navigate('Categories')}
            />
            <CuisineGrid dishes={myDishes} onPick={cuisine => navigation.navigate('CuisineDishes', { cuisine })} />
          </>
        ) : null}

        <SectionHeader
          title={t('home.categoriesTitle')}
          actionLabel={t('common.seeAll')}
          onAction={() => navigation.navigate('Categories')}
        />
        {categories.isLoading ? (
          <Skeleton height={148} borderRadius={radius.card} />
        ) : categories.isError && !categories.data ? (
          <ErrorState error={categories.error} onRetry={() => categories.refetch()} />
        ) : (
          <FlatList
            horizontal
            inverted={isRTL}
            data={meals}
            keyExtractor={item => String(item.id)}
            style={styles.row}
            contentContainerStyle={styles.rowContent}
            showsHorizontalScrollIndicator={false}
            ItemSeparatorComponent={Separator}
            renderItem={({ item }) => (
              <CategoryCard
                category={item}
                variant="tile"
                onPress={() => navigation.navigate('CategoryDishes', { slug: item.slug, name: item.name })}
              />
            )}
          />
        )}

        {popular.isLoading ? (
          <>
            <SectionHeader title={t('home.popularTitle')} />
            <LoadingSkeleton variant="dishCard" count={3} />
          </>
        ) : popular.isError && !popularDishes ? (
          <ErrorState error={popular.error} onRetry={() => popular.refetch()} />
        ) : popularDishes?.some(dish => dish.id !== hero?.id) ? (
          <>
            <SectionHeader title={t('home.popularTitle')} />
            {dishRow(popularDishes, 'home-popular')}
          </>
        ) : null}
      </ScrollView>
      {/* Keeps scrolled content from showing behind the clock and status icons. */}
      <View pointerEvents="none" style={[styles.statusBar, { height: insets.top }]} />
    </View>
  );
}

const Separator = () => <View style={{ width: spacing.md }} />;

const useStyles = makeStyles(colors => ({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxxl },
  statusBar: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: colors.background },
  subtitle: { marginTop: spacing.xs },
  search: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.7 },
  hero: { marginTop: spacing.xl, marginBottom: spacing.md },
  assistant: { marginTop: spacing.md },
  // Lets the cards run to the screen edges, outside the padded content.
  row: { marginHorizontal: -spacing.xl },
  rowContent: { paddingHorizontal: spacing.xl },
}));
