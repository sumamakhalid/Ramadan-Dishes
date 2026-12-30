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
      <Logo size={LOGO_SIZE} />
      <Animated.View
        style={[
          styles.name,
          { opacity: name, transform: [{ translateY: name.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] },
        ]}>
        <LogoName width={250} />
      </Animated.View>

      <ActivityIndicator color={lightColors.brand} style={styles.spinner} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: lightColors.brandNight, alignItems: 'center', justifyContent: 'center' },
  // Outside the layout, so the symbol stays exactly where the native splash drew it.
  name: { position: 'absolute', top: '50%', marginTop: LOGO_SIZE / 2 + spacing.xl },
  spinner: { position: 'absolute', bottom: 80 },
});
