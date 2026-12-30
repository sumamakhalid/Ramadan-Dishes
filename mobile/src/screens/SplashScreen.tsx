import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, StatusBar, StyleSheet, View } from 'react-native';
import BootSplash from 'react-native-bootsplash';
import { Logo, LogoName } from '@/components';
import { useBootStore } from '@/store/bootStore';
import { lightColors, spacing } from '@/theme';

/**
 * JS splash shown while auth bootstrap runs (token from Keychain, GET /me).
 * It takes over seamlessly from the native splash (same background + logo, navy in
 * light and dark mode), then
 * the navigator moves on once auth is resolved and ~1.2s have passed.
 */
/** Visible time of this screen, counted from when the native splash is gone. */
const MIN_VISIBLE_MS = 1200;
/** The size of the symbol in bootsplash_logo.png. */
const LOGO_SIZE = 160;
const NAME_WIDTH = 250;
/** Space the name takes below the symbol: the gap and its own height (see LogoName). */
const NAME_SPACE = spacing.xl + (NAME_WIDTH * 184) / 664;

export function SplashScreen() {
  const name = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    // Hide the native splash once this identical-looking screen is drawn, then bring in
    // the name and keep it up long enough to read before the navigator moves on.
    BootSplash.hide({ fade: true }).finally(() => {
      Animated.timing(name, { toValue: 1, duration: 450, useNativeDriver: true }).start();
      timer = setTimeout(() => useBootStore.getState().finishSplash(), MIN_VISIBLE_MS);
    });

    return () => clearTimeout(timer);
  }, [name]);

  return (
    <View style={styles.container} testID="splash-screen">
      <StatusBar barStyle="light-content" />
      {/* Starts with the symbol where the native splash drew it, then moves up so symbol and name are centred together. */}
      <Animated.View
        style={[
          styles.logo,
          {
            transform: [{ translateY: name.interpolate({ inputRange: [0, 1], outputRange: [0, -NAME_SPACE / 2] }) }],
          },
        ]}>
        <Logo size={LOGO_SIZE} />
        <Animated.View style={[styles.name, { opacity: name }]}>
          <LogoName width={NAME_WIDTH} />
        </Animated.View>
      </Animated.View>

      <ActivityIndicator color={lightColors.brand} style={styles.spinner} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: lightColors.brandNight, alignItems: 'center', justifyContent: 'center' },
  logo: { alignSelf: 'stretch', alignItems: 'center' },
  // Outside the layout, so only the symbol is centred at first.
  name: { position: 'absolute', top: LOGO_SIZE + spacing.xl, left: 0, right: 0, alignItems: 'center' },
  spinner: { position: 'absolute', bottom: 80 },
});
