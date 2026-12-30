import React, { useMemo, useRef, useState } from 'react';
import { Alert, Animated, Linking, Pressable, Share, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Check, ChefHat, Leaf, Minus, Plus, Share2, Trash2 } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { trackEvent } from '@/api/endpoints/events';
import { ApiError } from '@/api/errors';
import {
  AppText,
  Button,
  Chip,
  Emoji,
  EmptyState,
  ErrorState,
  FavoriteButton,
  Icon,
  LoadingSkeleton,
  Plate,
  Row,
  SpiceIndicator,
  StatusBarIcons,
  TextLink,
} from '@/components';
import { useDeleteMyDish, useDish } from '@/hooks/api';
import type { RootStackScreenProps } from '@/navigation/types';
import { toast } from '@/store/toastStore';
import { HIT_SLOP, makeStyles, radius, spacing, useColors } from '@/theme';
import type { DishDetail, DishIngredient } from '@/types/api';
import { cuisineColors, CUISINES } from '@/utils/cuisines';
import { scaleQuantity } from '@/utils/quantity';
import { minutesLabel } from '@/utils/time';

const PLATE = 270;
/** Height of the row of round buttons at the top. */
const BAR_HEIGHT = 60;
const MAX_SERVINGS = 20;

type Tab = 'ingredients' | 'steps';

export function RecipeDetailScreen({ navigation, route }: RootStackScreenProps<'RecipeDetail'>) {
  const styles = useStyles();
  const { t } = useTranslation();
  const { slug, ownedIngredientIds } = route.params;
  const insets = useSafeAreaInsets();
  const { data: dish, isLoading, error, refetch } = useDish(slug);

  const { mutate: deleteDish, isPending: deleting } = useDeleteMyDish();

  const scrollY = useRef(new Animated.Value(0)).current;

  const back = (
    <FloatingButton onPress={() => navigation.goBack()} label={t('common.back')}>
      <Icon icon={ArrowLeft} directional size={22} />
    </FloatingButton>
  );

  // Cached data wins over a failed background refresh (e.g. offline).
  if (!dish) {
    return (
      <View style={styles.root}>
        <View style={[styles.topBar, { paddingTop: insets.top + spacing.sm }]}>{back}</View>
        {isLoading ? (
          <LoadingSkeleton variant="detail" count={5} />
        ) : error instanceof ApiError && error.isNotFound ? (
          <EmptyState title={t('errors.notFound')} />
        ) : (
          <ErrorState error={error} onRetry={() => refetch()} />
        )}
      </View>
    );
  }

  const share = () => {
    trackEvent('share');
    Share.share({
      message: t('recipe.shareMessage', { name: dish.name, time: minutesLabel(t, dish.total_time) }),
    });
  };

  const askToDelete = () =>
    Alert.alert(t('recipe.deleteTitle'), t('recipe.deleteMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('recipe.delete'),
        style: 'destructive',
        onPress: () =>
          deleteDish(dish.id, {
            onSuccess: () => {
              toast.success(t('recipe.deleted'));
              navigation.goBack();
            },
            onError: e => toast.error(e.message),
          }),
      },
    ]);

  const { bg, fg } = cuisineColors(dish.cuisine);
  const country = dish.cuisine ? CUISINES[dish.cuisine] : undefined;

  // The plate sinks behind the sheet as the page scrolls up, and grows a little when pulled down.
  const plateMove = scrollY.interpolate({
    inputRange: [0, PLATE],
    outputRange: [0, PLATE * 0.35],
    extrapolate: 'clamp',
  });
  const plateScale = scrollY.interpolate({
    inputRange: [-PLATE, 0, PLATE],
    outputRange: [1.3, 1, 0.8],
    extrapolate: 'clamp',
  });
  const barOpacity = scrollY.interpolate({
    inputRange: [PLATE - 40, PLATE + 30],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.root} testID="recipe-detail">
      <StatusBarIcons on={fg} />
      {/* Only the top half, so pulling past the end of the page doesn't show the colour below the sheet. */}
      <View style={[styles.backdrop, { backgroundColor: bg }]} />
      <Animated.ScrollView
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + BAR_HEIGHT }]}
        showsVerticalScrollIndicator={false}>
        <Animated.View style={[styles.plate, { transform: [{ translateY: plateMove }, { scale: plateScale }] }]}>
          <Plate uri={dish.image_url} size={PLATE} color={fg} priority="high" />
        </Animated.View>

        <View style={[styles.heading, { backgroundColor: bg }]}>
          {country ? (
            <AppText variant="label" weight="bold" style={{ color: fg }}>
              {`${country.flag} ${t(`interests.options.${dish.cuisine}`)}`}
            </AppText>
          ) : null}
          <AppText variant="display" style={[styles.name, { color: fg }]} accessibilityRole="header">
            {dish.name}
          </AppText>
        </View>

        <View style={[styles.sheetEdge, { backgroundColor: bg }]}>
          <View style={[styles.sheet, { paddingBottom: 120 + insets.bottom }]}>
            <RecipeBody dish={dish} ownedIngredientIds={ownedIngredientIds} />
            {dish.source?.name ? <SourceCredit name={dish.source.name} url={dish.source.url} /> : null}
            {dish.is_mine ? (
              <Button
                title={t('recipe.delete')}
                icon={Trash2}
                variant="ghost"
                loading={deleting}
                onPress={askToDelete}
                style={styles.delete}
                testID="recipe-delete"
              />
            ) : null}
          </View>
        </View>
      </Animated.ScrollView>

      {/* Bar with the name, once the big one has scrolled away */}
      <Animated.View
        pointerEvents="none"
        style={[styles.bar, { backgroundColor: bg, height: insets.top + BAR_HEIGHT, opacity: barOpacity }]}>
        <AppText
          variant="title"
          align="center"
          numberOfLines={1}
          style={[styles.barTitle, { color: fg, marginTop: insets.top + 18 }]}>
          {dish.name}
        </AppText>
      </Animated.View>

      {/* Floating buttons: back at the reading start, heart + share at the end */}
      <Row justify="space-between" style={[styles.topBar, { paddingTop: insets.top + spacing.sm }]}>
        {back}
        <Row gap={spacing.sm}>
          <FloatingButton onPress={share} label={t('recipe.share')} testID="recipe-share">
            <Icon icon={Share2} size={20} />
          </FloatingButton>
          <FavoriteButton dishId={dish.id} size={21} testID="recipe-favorite" />
        </Row>
      </Row>

      {/* Sticky start button */}
      <View
        pointerEvents="box-none"
        style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.md) + spacing.sm }]}>
        <Button
          title={t('recipe.startCooking')}
          icon={ChefHat}
          size="lg"
          onPress={() => navigation.navigate('CookingMode', { slug: dish.slug })}
          disabled={dish.steps.length === 0}
          testID="start-cooking"
        />
      </View>
    </View>
  );
}

/** Where the recipe comes from, as a link when there is a page for it. */
function SourceCredit({ name, url }: { name: string; url: string | null }) {
  const styles = useStyles();
  const { t } = useTranslation();
  const label = t('recipe.source', { name });
  return (
    <View style={styles.source}>
      {url ? (
        <TextLink label={label} onPress={() => Linking.openURL(url).catch(() => {})} testID="recipe-source" />
      ) : (
        <AppText variant="bodySmall" color="muted">
          {label}
        </AppText>
      )}
    </View>
  );
}

function RecipeBody({ dish, ownedIngredientIds }: { dish: DishDetail; ownedIngredientIds?: number[] }) {
  const styles = useStyles();
  const { t } = useTranslation();
  const [servings, setServings] = useState(dish.servings);
  const [tab, setTab] = useState<Tab>('ingredients');
  const [checked, setChecked] = useState<Set<number>>(new Set());

  const block = cuisineColors(dish.cuisine);
  const factor = servings / dish.servings;
  const owned = useMemo(() => (ownedIngredientIds ? new Set(ownedIngredientIds) : null), [ownedIngredientIds]);

  const toggle = (id: number) =>
    setChecked(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  return (
    <>
      {/* The three things people check first */}
      <Row gap={spacing.md} align="flex-start">
        <Fact wide label={t('recipe.time')} value={minutesLabel(t, dish.total_time)} />
        <Fact label={t('recipe.difficulty')} value={t(`difficulty.${dish.difficulty}`)} />
        <Fact label={t('recipe.spice')} value={t(`spice.${dish.spice_level}`)}>
          <SpiceIndicator level={dish.spice_level} size={18} />
        </Fact>
      </Row>
      {/* Saved chat recipes only know the total. */}
      {dish.is_mine ? null : (
        <AppText variant="bodySmall" color="muted" style={styles.times}>
          {t('recipe.prepCook', {
            prep: minutesLabel(t, dish.prep_time),
            cook: minutesLabel(t, dish.cook_time),
          })}
        </AppText>
      )}

      {dish.description ? (
        <AppText variant="body" color="textSecondary" style={styles.description}>
          {dish.description}
        </AppText>
      ) : null}

      <Row gap={spacing.sm} wrap style={styles.chips}>
        {(dish.categories ?? []).map(category => (
          <Chip key={category.id} label={category.name} size="sm" />
        ))}
        {dish.is_vegetarian ? <Chip label={t('common.vegetarian')} icon={Leaf} size="sm" tone="success" /> : null}
      </Row>
      {dish.is_ai ? (
        <View style={styles.aiNote} testID="ai-dish-note">
          <AppText variant="label" weight="bold" style={styles.aiText}>
            {t('recipe.aiTitle')}
          </AppText>
          <AppText variant="caption" style={styles.aiText}>
            {t('assistant.recipe.warning')}
          </AppText>
        </View>
      ) : null}

      {/* Servings stepper */}
      <Row justify="space-between" style={styles.servings}>
        <AppText variant="title">{t('recipe.servingsLabel')}</AppText>
        <Row gap={spacing.md}>
          <StepperButton
            icon={Minus}
            label={t('recipe.decreaseServings')}
            disabled={servings <= 1}
            onPress={() => setServings(s => Math.max(1, s - 1))}
            testID="servings-minus"
          />
          <AppText variant="h3" style={styles.servingsValue} align="center" testID="servings-value">
            {servings}
          </AppText>
          <StepperButton
            icon={Plus}
            label={t('recipe.increaseServings')}
            disabled={servings >= MAX_SERVINGS}
            onPress={() => setServings(s => Math.min(MAX_SERVINGS, s + 1))}
            testID="servings-plus"
          />
        </Row>
      </Row>

      {/* Tabs */}
      <Row style={styles.tabs}>
        {(['ingredients', 'steps'] as Tab[]).map(key => (
          <Pressable
            key={key}
            onPress={() => setTab(key)}
            style={[styles.tab, tab === key && styles.tabActive]}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === key }}
            testID={`tab-${key}`}>
            <AppText variant="label" weight="bold" align="center" color={tab === key ? 'onInk' : 'textSecondary'}>
              {key === 'ingredients'
                ? `${t('recipe.ingredients')} (${dish.ingredients.length})`
                : `${t('recipe.steps')} (${dish.steps.length})`}
            </AppText>
          </Pressable>
        ))}
      </Row>

      {tab === 'ingredients' ? (
        <View style={styles.list}>
          {(dish.ingredients ?? []).map(ingredient => (
            <IngredientRow
              key={ingredient.id}
              ingredient={ingredient}
              quantity={scaleQuantity(ingredient.quantity, factor)}
              checked={checked.has(ingredient.id)}
              onToggle={() => toggle(ingredient.id)}
              // Pantry staples count as owned, as in the matcher; optional extras are never "needed".
              status={
                owned
                  ? owned.has(ingredient.id) || ingredient.is_pantry_staple
                    ? 'have'
                    : ingredient.is_optional
                    ? null
                    : 'need'
                  : null
              }
            />
          ))}
        </View>
      ) : (
        <View style={styles.list}>
          {(dish.steps ?? []).map(step => (
            <Row key={step.step_number} gap={spacing.lg} align="flex-start" style={styles.step}>
              <View style={[styles.stepNumber, { backgroundColor: block.bg }]}>
                <AppText variant="title" weight="extrabold" align="center" style={{ color: block.fg }}>
                  {step.step_number}
                </AppText>
              </View>
              <AppText variant="body" style={styles.stepText}>
                {step.text}
              </AppText>
            </Row>
          ))}
        </View>
      )}
    </>
  );
}

function IngredientRow({
  ingredient,
  quantity,
  checked,
  onToggle,
  status,
}: {
  ingredient: DishIngredient;
  quantity: string | null;
  checked: boolean;
  onToggle: () => void;
  /** From the ingredient finder: 'have' = green, 'need' = orange. */
  status: 'have' | 'need' | null;
}) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const muted = ingredient.is_pantry_staple;

  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      style={[
        styles.ingredient,
        !!status && styles.marked,
        status === 'have' && styles.have,
        status === 'need' && styles.need,
      ]}
      testID={`ingredient-${ingredient.slug}`}>
      <Row gap={spacing.md}>
        <View style={[styles.checkbox, checked && styles.checkboxOn]}>
          {checked ? <Icon icon={Check} size={14} color={colors.onInk} strokeWidth={3.5} /> : null}
        </View>
        <Emoji style={styles.ingredientIcon}>{ingredient.icon ?? '•'}</Emoji>
        <View style={styles.flex}>
          <AppText
            variant="body"
            weight="semibold"
            style={checked ? styles.struck : undefined}
            color={muted ? 'textSecondary' : 'text'}>
            {ingredient.name}
            {ingredient.is_optional ? (
              <AppText variant="caption" color="muted">{`  ${t('recipe.optionalLabel')}`}</AppText>
            ) : null}
          </AppText>
          {status ? (
            <AppText variant="caption" weight="bold" color={status === 'have' ? 'success' : 'primary'}>
              {status === 'have' ? t('recipe.youHave') : t('recipe.youNeed')}
            </AppText>
          ) : muted ? (
            <AppText variant="caption" color="muted">
              {t('recipe.pantry')}
            </AppText>
          ) : null}
        </View>
        {quantity ? (
          <AppText variant="label" weight="extrabold" align="end" style={styles.quantity}>
            {quantity}
          </AppText>
        ) : null}
      </Row>
    </Pressable>
  );
}

function Fact({ label, value, wide, children }: { label: string; value: string; wide?: boolean; children?: React.ReactNode }) {
  const styles = useStyles();
  return (
    <View style={wide ? styles.wideFact : styles.flex}>
      <AppText variant="h3" weight="extrabold" numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </AppText>
      <Row gap={spacing.xs}>
        <AppText variant="caption" color="muted">
          {label}
        </AppText>
        {children}
      </Row>
    </View>
  );
}

function StepperButton({
  icon,
  label,
  onPress,
  disabled,
  testID,
}: {
  icon: typeof Plus;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  testID?: string;
}) {
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={HIT_SLOP}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.stepper, disabled && styles.disabled, pressed && styles.pressed]}
      testID={testID}>
      <Icon icon={icon} size={20} strokeWidth={2.8} />
    </Pressable>
  );
}

function FloatingButton({
  children,
  onPress,
  label,
  testID,
}: {
  children: React.ReactNode;
  onPress: () => void;
  label: string;
  testID?: string;
}) {
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      hitSlop={HIT_SLOP}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.floating, pressed && styles.pressed]}
      testID={testID}>
      {children}
    </Pressable>
  );
}

const useStyles = makeStyles(colors => ({
  root: { flex: 1, backgroundColor: colors.background },
  wideFact: { flex: 1.5 },
  flex: { flex: 1 },
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, height: '50%' },
  content: { flexGrow: 1 },
  plate: { alignSelf: 'center' },
  heading: { paddingHorizontal: spacing.xxl, paddingTop: spacing.xl, paddingBottom: spacing.xxl, gap: spacing.xs },
  name: { fontSize: 36, lineHeight: 39 },
  sheetEdge: { flexGrow: 1 },
  sheet: {
    flexGrow: 1,
    minHeight: 500,
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.xxl,
  },
  topBar: { position: 'absolute', top: 0, left: 0, right: 0, paddingHorizontal: spacing.lg },
  bar: { position: 'absolute', top: 0, left: 0, right: 0 },
  barTitle: { marginHorizontal: 116 },
  floating: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.floatingSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  delete: { marginTop: spacing.xl },
  times: { marginTop: spacing.sm },
  description: { marginTop: spacing.lg },
  chips: { marginTop: spacing.lg },
  aiNote: {
    backgroundColor: colors.sun,
    borderRadius: radius.card,
    padding: spacing.md,
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  aiText: { color: colors.onSun },
  servings: {
    marginTop: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    paddingVertical: spacing.md,
    paddingLeft: spacing.xl,
    paddingRight: spacing.md,
  },
  servingsValue: { minWidth: 32 },
  stepper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  disabled: { opacity: 0.35 },
  pressed: { opacity: 0.7 },
  tabs: { marginTop: spacing.xl, backgroundColor: colors.surfaceMuted, borderRadius: radius.pill, padding: 5 },
  tab: { flex: 1, minHeight: 46, justifyContent: 'center', borderRadius: radius.pill },
  tabActive: { backgroundColor: colors.ink },
  list: { marginTop: spacing.lg },
  ingredient: {
    paddingVertical: spacing.md,
    minHeight: 58,
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceMuted,
  },
  marked: { borderBottomWidth: 0, borderRadius: radius.md, paddingHorizontal: spacing.md, marginBottom: spacing.sm },
  have: { backgroundColor: colors.successLight },
  need: { backgroundColor: colors.primaryLight },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.muted,
  },
  checkboxOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  source: { marginTop: spacing.xl, alignItems: 'flex-start' },
  ingredientIcon: { color: colors.text, fontSize: 21, lineHeight: 28 },
  struck: { textDecorationLine: 'line-through', color: colors.muted },
  quantity: { maxWidth: '38%' },
  step: { marginBottom: spacing.xxl },
  stepNumber: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  stepText: { flex: 1, paddingTop: spacing.sm + 1 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: spacing.xl, paddingTop: spacing.md },
}));
