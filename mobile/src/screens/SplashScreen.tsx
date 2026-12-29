import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, Easing, View } from 'react-native';
import BootSplash from 'react-native-bootsplash';
import { useTranslation } from 'react-i18next';
import { AppText, Logo } from '@/components';
import { useBootStore } from '@/store/bootStore';
import { makeStyles, spacing, useColors } from '@/theme';

/**
 * JS splash shown while auth bootstrap runs (token from Keychain, GET /me).
 * It takes over seamlessly from the native splash (same background + logo), then
 * the navigator moves on once auth is resolved and ~1.2s have passed.
 */
/** Visible time of this screen, counted from when the native splash is gone. */
const MIN_VISIBLE_MS = 1200;

export function SplashScreen() {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const logo = useRef(new Animated.Value(0)).current;
  const text = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    // Hide the native splash once this identical-looking screen is drawn, then
    // animate and keep it up long enough to read before the navigator moves on.
    BootSplash.hide({ fade: true }).finally(() => {
      Animated.sequence([
        Animated.timing(logo, {
          toValue: 1,
          duration: 550,
          easing: Easing.out(Easing.back(1.6)),
          useNativeDriver: true,
        }),
        Animated.timing(text, { toValue: 1, duration: 350, useNativeDriver: true }),
      ]).start();
      timer = setTimeout(() => useBootStore.getState().finishSplash(), MIN_VISIBLE_MS);
    });

    return () => clearTimeout(timer);
  }, [logo, text]);

  return (
    <View style={styles.container} testID="splash-screen">
      <Animated.View
        style={{
          opacity: logo.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }),
          transform: [{ scale: logo.interpolate({ inputRange: [0, 1], outputRange: [0.86, 1] }) }],
        }}>
        <Logo size={140} />
      </Animated.View>

      <Animated.View
        style={[
          styles.texts,
          { opacity: text, transform: [{ translateY: text.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] },
        ]}>
        <AppText variant="display" align="center" style={styles.name}>
          {t('app.name')}
        </AppText>
      </Animated.View>

      <ActivityIndicator color={colors.primary} style={styles.spinner} />
    </View>
  );
}

const useStyles = makeStyles(colors => ({
  container: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  texts: { marginTop: spacing.lg, alignItems: 'center' },
  name: { fontSize: 44, lineHeight: 50 },
  spinner: { position: 'absolute', bottom: 80 },
}));
