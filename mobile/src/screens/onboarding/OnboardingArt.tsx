import React from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText, Logo } from '@/components';
import { makeStyles, radius, spacing } from '@/theme';
import { CUISINES } from '@/utils/cuisines';
import type { Slide } from './slides';

/** One drawing per slide, made of the app's own shapes. Decorative. */
export function OnboardingArt({ slide, size }: { slide: Slide; size: number }) {
  return (
    <View
      style={{ width: size, height: size }}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden>
      {slide.key === 'welcome' ? (
        <LogoPlate size={size} />
      ) : slide.key === 'world' ? (
        <CountryPlates size={size} />
      ) : (
        <Chat />
      )}
    </View>
  );
}

/** The logo on a white plate, with two smaller plates behind it. */
function LogoPlate({ size }: { size: number }) {
  const styles = useStyles();
  const circle = (share: number) => ({ width: size * share, height: size * share, borderRadius: size });
  return (
    <View style={styles.center}>
      <View style={[styles.circle, styles.plateOne, circle(0.42)]} />
      <View style={[styles.circle, styles.plateTwo, circle(0.34)]} />
      <View style={[styles.white, circle(0.8)]}>
        <Logo size={size * 0.56} />
      </View>
    </View>
  );
}

/** Every country in the app: its flag on its colour, three to a row. */
function CountryPlates({ size }: { size: number }) {
  const styles = useStyles();
  const plate = size * 0.3;
  return (
    <View style={styles.plates}>
      {Object.entries(CUISINES).map(([key, { flag, bg }]) => (
        <View
          key={key}
          style={[styles.country, { width: plate, height: plate, borderRadius: plate / 2, backgroundColor: bg }]}>
          <Text allowFontScaling={false} style={{ fontSize: plate * 0.44, lineHeight: plate * 0.58 }}>
            {flag}
          </Text>
        </View>
      ))}
    </View>
  );
}

/** A short chat about dinner. */
function Chat() {
  const styles = useStyles();
  const { t } = useTranslation();
  return (
    <View style={styles.chat}>
      {[0, 1, 2, 3].map(i => {
        const reply = i % 2 === 1;
        return (
          <View key={i} style={[styles.bubble, reply ? styles.reply : styles.question]}>
            <AppText variant="title" maxFontSizeMultiplier={1} color={reply ? 'white' : 'black'}>
              {t(`onboarding.assistant.chat.${i}`)}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles(colors => ({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  circle: { position: 'absolute' },
  plateOne: { top: 0, right: 0, backgroundColor: colors.sun },
  plateTwo: { bottom: 0, left: 0, backgroundColor: '#C8322B' },
  white: { backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  plates: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignContent: 'space-between',
  },
  country: { alignItems: 'center', justifyContent: 'center' },
  chat: { flex: 1, justifyContent: 'center', gap: spacing.md },
  bubble: { maxWidth: '84%', borderRadius: radius.card, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  question: { alignSelf: 'flex-end', backgroundColor: colors.white, borderBottomRightRadius: 6 },
  reply: { alignSelf: 'flex-start', backgroundColor: colors.onPink, borderBottomLeftRadius: 6 },
}));
