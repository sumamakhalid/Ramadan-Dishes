import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Animated, PanResponder, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKeepAwake } from '@sayem314/react-native-keep-awake';
import { PartyPopper, X } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { AppText, Button, ErrorState, Icon, LoadingSkeleton, Row, StatusBarIcons } from '@/components';
import { useDish } from '@/hooks/api';
import type { RootStackScreenProps } from '@/navigation/types';
import { HIT_SLOP, makeStyles, radius, spacing, useColors, useTypography } from '@/theme';
import { cuisineColors } from '@/utils/cuisines';
import { haptics } from '@/utils/haptics';

const SWIPE_DISTANCE = 60;
/** Longer steps get smaller letters, so most fit without scrolling. */
const LONG_STEP = 150;

export function CookingModeScreen({ navigation, route }: RootStackScreenProps<'CookingMode'>) {
  const styles = useStyles();
  const colors = useColors();
  useKeepAwake(); // the screen stays on while cooking

  const { t } = useTranslation();
  const { isRTL } = useTypography();
  const insets = useSafeAreaInsets();
  const { data: dish, isLoading, error, refetch } = useDish(route.params.slug);
  const steps = useMemo(() => dish?.steps ?? [], [dish]);
  const [index, setIndex] = useState(0);

  // The recipe's country colour fills the screen; plain until the recipe is loaded.
  const { bg, fg } = dish ? cuisineColors(dish.cuisine) : { bg: colors.background, fg: colors.text };
  const text = steps[index]?.text ?? '';

  const total = steps.length;
  const done = total > 0 && index >= total;

  // Each step change slides the text in from the direction of travel.
  const slide = useRef(new Animated.Value(1)).current;
  const direction = useRef(1);
  useEffect(() => {
    slide.setValue(0);
    Animated.timing(slide, { toValue: 1, duration: 220, useNativeDriver: true }).start();
  }, [index, slide]);

  const go = useCallback(
    (delta: number) => {
      setIndex(current => {
        const nextIndex = Math.max(0, Math.min(total, current + delta));
        if (nextIndex !== current && delta > 0) {
          // A small tick per finished step, a bigger one when the recipe is done.
          if (nextIndex === total) {
            haptics.success();
          } else {
            haptics.light();
          }
        }
        direction.current = delta;
        return nextIndex;
      });
    },
    [total],
  );
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 20 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
        onPanResponderRelease: (_, g) => {
          if (Math.abs(g.dx) < SWIPE_DISTANCE) {
            return;
          }
          const forward = isRTL ? g.dx > 0 : g.dx < 0;
          go(forward ? 1 : -1);
        },
      }),
    [go, isRTL],
  );

  const close = () => {
    if (index > 0 && !done) {
      Alert.alert(t('cookingMode.closeTitle'), t('cookingMode.closeMessage', { current: index + 1, total }), [
        { text: t('cookingMode.keepCooking'), style: 'cancel' },
        { text: t('cookingMode.stop'), style: 'destructive', onPress: () => navigation.goBack() },
      ]);
    } else {
      navigation.goBack();
    }
  };

  const offset = (isRTL ? -40 : 40) * direction.current;

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: bg,
          paddingTop: insets.top + spacing.sm,
          paddingBottom: Math.max(insets.bottom, spacing.lg),
        },
      ]}
      testID="cooking-mode">
      <StatusBarIcons on={fg} />
      <Row justify="space-between" gap={spacing.md} style={styles.header}>
        <AppText variant="title" numberOfLines={1} style={[styles.flex, { color: fg }]}>
          {dish?.name ?? ''}
        </AppText>
        <Pressable
          onPress={close}
          hitSlop={HIT_SLOP}
          accessibilityRole="button"
          accessibilityLabel={t('cookingMode.exit')}
          style={styles.close}
          testID="cooking-close">
          <Icon icon={X} size={24} color={fg} strokeWidth={2.6} />
          <View style={[styles.closeCircle, { backgroundColor: fg }]} />
        </Pressable>
      </Row>

      {isLoading ? (
        <LoadingSkeleton count={4} />
      ) : !dish ? (
        <ErrorState error={error} onRetry={() => refetch()} />
      ) : (
        <>
          {/* One bar per step; the finished ones are solid. */}
          <Row
            gap={spacing.xs}
            style={styles.progress}
            accessible
            accessibilityLabel={
              done ? t('cookingMode.finish') : t('cookingMode.stepOf', { current: index + 1, total })
            }>
            {steps.map((step, i) => (
              <View
                key={step.step_number}
                style={[styles.bar, { backgroundColor: fg, opacity: i <= index ? 1 : 0.28 }]}
              />
            ))}
          </Row>

          <View style={styles.body} {...pan.panHandlers}>
            <Animated.View
              style={[
                styles.flex,
                {
                  opacity: slide,
                  transform: [{ translateX: slide.interpolate({ inputRange: [0, 1], outputRange: [offset, 0] }) }],
                },
              ]}>
              {done ? (
                <View style={styles.doneWrap}>
                  <Icon icon={PartyPopper} size={92} color={fg} strokeWidth={1.8} />
                  <AppText variant="display" align="center" style={{ color: fg }} testID="cooking-done">
                    {t('cookingMode.doneTitle')}
                  </AppText>
                  <Button
                    title={t('cookingMode.backToRecipe')}
                    variant="light"
                    size="lg"
                    onPress={() => navigation.goBack()}
                    style={styles.doneButton}
                    testID="cooking-back"
                  />
                </View>
              ) : (
                <ScrollView contentContainerStyle={styles.stepWrap} showsVerticalScrollIndicator={false}>
                  <AppText variant="label" weight="bold" style={{ color: fg }}>
                    {t('cookingMode.stepOf', { current: index + 1, total })}
                  </AppText>
                  <AppText
                    variant={text.length > LONG_STEP ? 'h2' : 'h1'}
                    weight="bold"
                    style={{ color: fg }}
                    testID="cooking-step-text">
                    {text}
                  </AppText>
                </ScrollView>
              )}
            </Animated.View>
            {!done ? (
              <AppText variant="caption" align="center" style={{ color: fg }}>
                {t('cookingMode.keepAwake')}
                {'\n'}
                {t('cookingMode.swipeHint')}
              </AppText>
            ) : null}
          </View>

          {!done ? (
            <Row gap={spacing.md} style={styles.footer}>
              <Button
                title={t('common.previous')}
                variant="light"
                size="lg"
                onPress={() => go(-1)}
                disabled={index === 0}
                fullWidth={false}
                style={styles.flex}
                testID="cooking-prev"
              />
              <Button
                title={index === total - 1 ? t('cookingMode.finish') : t('common.next')}
                variant="dark"
                size="lg"
                onPress={() => go(1)}
                fullWidth={false}
                style={styles.flex}
                testID="cooking-next"
              />
            </Row>
          ) : null}
        </>
      )}
    </View>
  );
}

const useStyles = makeStyles(() => ({
  root: { flex: 1, paddingHorizontal: spacing.xxl },
  flex: { flex: 1 },
  header: { minHeight: 48 },
  close: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  closeCircle: { position: 'absolute', width: 48, height: 48, borderRadius: 24, opacity: 0.16 },
  progress: { marginTop: spacing.lg },
  bar: { flex: 1, height: 7, borderRadius: radius.pill },
  body: { flex: 1, paddingVertical: spacing.xl },
  stepWrap: { flexGrow: 1, justifyContent: 'center', gap: spacing.lg },
  doneWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.xl },
  doneButton: { marginTop: spacing.lg },
  footer: { paddingTop: spacing.md },
}));
