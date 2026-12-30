import React, { useEffect, useMemo, useState } from 'react';
import { StatusBar, View } from 'react-native';
import { DarkTheme, DefaultTheme, NavigationContainer, Theme } from '@react-navigation/native';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import DeviceInfo from 'react-native-device-info';
import { I18nextProvider } from 'react-i18next';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CACHE_MAX_AGE, queryClient, queryPersister, shouldPersistQuery } from '@/api/queryClient';
import i18n, { setI18nLanguage } from '@/i18n';
import { trackEvent } from '@/api/endpoints/events';
import { ErrorBoundary, LoginPromptSheet, OfflineBanner, ToastHost } from '@/components';
import { RootNavigator } from '@/navigation/RootNavigator';
import { navigationRef } from '@/navigation/navigationRef';
import { useAuthStore } from '@/store/authStore';
import { useGuestHistoryStore } from '@/store/guestHistoryStore';
import { useKitchenStore } from '@/store/kitchenStore';
import { useLanguageStore } from '@/store/languageStore';
import { useRecentSearchesStore } from '@/store/recentSearchesStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useSuggestionHistoryStore } from '@/store/suggestionHistoryStore';
import { makeStyles, useColors, useIsDark } from '@/theme';

export default function App() {
  const [ready, setReady] = useState(false);
  const styles = useStyles();
  const colors = useColors();
  const isDark = useIsDark();

  const navigationTheme: Theme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
        notification: colors.primary,
      },
    };
  }, [colors, isDark]);

  useEffect(() => {
    (async () => {
      // First, so nothing is drawn or loaded in the wrong language.
      setI18nLanguage(await useLanguageStore.getState().hydrate());
      await useGuestHistoryStore.getState().hydrate();
      await useKitchenStore.getState().hydrate();
      await useRecentSearchesStore.getState().hydrate();
      await useSettingsStore.getState().hydrate();
      await useSuggestionHistoryStore.getState().hydrate();
      setReady(true);

      // Reading the saved token, profile and answers runs behind the Splash screen.
      useAuthStore.getState().bootstrap();
      trackEvent('app_open');
    })();
  }, []);

  if (!ready) {
    // The native splash (react-native-bootsplash) is still covering the screen here;
    // SplashScreen hides it once it renders.
    return <View style={styles.boot} />;
  }

  return (
    <SafeAreaProvider>
      {/* Status bar icons contrast with the background: dark on cream, light in dark mode. */}
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <I18nextProvider i18n={i18n}>
        <PersistQueryClientProvider
          client={queryClient}
          persistOptions={{
            persister: queryPersister,
            maxAge: CACHE_MAX_AGE,
            // A new app build discards the old cache (response shapes may have changed).
            buster: DeviceInfo.getBuildNumber(),
            dehydrateOptions: { shouldDehydrateQuery: shouldPersistQuery },
          }}>
          <NavigationContainer ref={navigationRef} theme={navigationTheme}>
            <ErrorBoundary>
              <RootNavigator />
            </ErrorBoundary>
          </NavigationContainer>
          <OfflineBanner />
          <LoginPromptSheet />
          <ToastHost />
        </PersistQueryClientProvider>
      </I18nextProvider>
    </SafeAreaProvider>
  );
}

const useStyles = makeStyles(colors => ({
  boot: { flex: 1, backgroundColor: colors.background },
}));
