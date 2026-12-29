import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, BackHandler, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { AppText, Button, Row, StatusBarIcons, TextLink } from '@/components';
import { useBootStore } from '@/store/bootStore';
import { makeStyles, spacing, useColors } from '@/theme';
import { OnboardingArt } from './OnboardingArt';
import { Slide, SLIDES } from './slides';

/** Room the controls take, kept free on every slide. */
const TOP_HEIGHT = 56;
const BOTTOM_HEIGHT = 136;

/**
 * Shown once, after the splash, on the first opening of the app. Finishing or
 * skipping is remembered, and the navigator then moves on to Login or Home.
 */
export function OnboardingScreen() {
  const styles = useStyles();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { width, height } = useWindowDimensions();
  const finish = useBootStore(s => s.finishOnboarding);
  const scroller = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const [index, setIndex] = useState(0);
  const tint = colors[SLIDES[index].text];
  const isLast = index === SLIDES.length - 1;

  // Kept stable: re-attaching the event while a finger is moving can lose the swipe.
  const onScroll = useMemo(
    () =>
      Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
        useNativeDriver: true,
        listener: (e: { nativeEvent: { contentOffset: { x: number } } }) => {
          const page = Math.round(e.nativeEvent.contentOffset.x / width);
          setIndex(Math.max(0, Math.min(SLIDES.length - 1, page)));
        },
      }),
    [scrollX, width],
  );

  const goTo = useCallback((page: number) => scroller.current?.scrollTo({ x: page * width, animated: true }), [width]);

  // Android Back returns to the previous slide; on the first one it leaves the app.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (index === 0) {
        return false;
      }
      goTo(index - 1);
      return true;
    });
    return () => sub.remove();
  }, [index, goTo]);

  const artSize = Math.min(width * 0.76, height * 0.36);

  return (
    <View style={styles.root} testID="onboarding-screen">
      <StatusBarIcons on={tint} />
      <Animated.ScrollView
        ref={scroller}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={onScroll}>
        {SLIDES.map((slide, i) => (
          <OnboardingSlide key={slide.key} slide={slide} width={width} artSize={artSize} active={i === index} />
        ))}
      </Animated.ScrollView>

      {/* The slides fill the screen with their colour, so the controls lie on top of them. */}
      <Row justify="flex-end" style={[styles.top, { top: insets.top }]}>
        {isLast ? null : (
          <TextLink label={t('onboarding.skip')} onPress={finish} tint={tint} testID="onboarding-skip" />
        )}
      </Row>
      <View
        pointerEvents="box-none"
        style={[styles.bottom, { paddingBottom: Math.max(insets.bottom, spacing.md) + spacing.lg }]}>
        <Row
          justify="center"
          gap={spacing.sm}
          accessible
          accessibilityLabel={t('onboarding.progress', { current: index + 1, total: SLIDES.length })}>
          {SLIDES.map((slide, i) => {
            const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
            return (
              <Animated.View
                key={slide.key}
                style={[
                  styles.dot,
                  {
                    backgroundColor: tint,
                    opacity: scrollX.interpolate({ inputRange, outputRange: [0.3, 1, 0.3], extrapolate: 'clamp' }),
                    transform: [
                      { scale: scrollX.interpolate({ inputRange, outputRange: [1, 1.35, 1], extrapolate: 'clamp' }) },
                    ],
                  },
                ]}
              />
            );
          })}
        </Row>
        <Button
          title={isLast ? t('onboarding.start') : t('common.next')}
          size="lg"
          variant="dark"
          onPress={isLast ? finish : () => goTo(index + 1)}
          testID="onboarding-next"
        />
      </View>
    </View>
  );
}

interface SlideProps {
  slide: Slide;
  width: number;
  artSize: number;
  active: boolean;
}

/** One page. It scrolls up and down only if its content doesn't fit, so it never competes for a sideways swipe. */
function SlidePage({ slide, width, artSize, active }: SlideProps) {
  const styles = useStyles();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const color = colors[slide.text];
  const [space, setSpace] = useState(0);
  const [needed, setNeeded] = useState(0);

  return (
    <ScrollView
      style={{ width, backgroundColor: colors[slide.background] }}
      contentContainerStyle={[
        styles.slide,
        { paddingTop: insets.top + TOP_HEIGHT, paddingBottom: insets.bottom + BOTTOM_HEIGHT },
      ]}
      scrollEnabled={space > 0 && needed > space + 1}
      onLayout={e => setSpace(e.nativeEvent.layout.height)}
      onContentSizeChange={(_, contentHeight) => setNeeded(contentHeight)}
      showsVerticalScrollIndicator={false}
      // Screen readers should only find the slide that is on screen.
      importantForAccessibility={active ? 'auto' : 'no-hide-descendants'}
      accessibilityElementsHidden={!active}
      testID={`onboarding-${slide.key}`}>
      <OnboardingArt slide={slide} size={artSize} />
      <View style={styles.texts}>
        <AppText variant="display" style={[styles.title, { color }]} accessibilityRole="header">
          {t(`onboarding.${slide.key}.title`)}
        </AppText>
        <AppText variant="body" weight="medium" style={{ color }}>
          {t(`onboarding.${slide.key}.text`)}
        </AppText>
      </View>
    </ScrollView>
  );
}

const OnboardingSlide = memo(SlidePage);

const useStyles = makeStyles(colors => ({
  root: { flex: 1, backgroundColor: colors.background },
  top: { position: 'absolute', left: 0, right: 0, minHeight: TOP_HEIGHT, paddingHorizontal: spacing.xxl },
  slide: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xxl },
  // Room for a three-line title and three lines of text, so the art sits at the same height on every slide.
  texts: { marginTop: spacing.xxxl, gap: spacing.md, width: '100%', maxWidth: 460, minHeight: 205 },
  title: { fontSize: 38, lineHeight: 41 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: spacing.xxl, gap: spacing.xl },
  dot: { width: 8, height: 8, borderRadius: 4 },
}));
