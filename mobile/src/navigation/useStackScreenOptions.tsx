import React, { useMemo } from 'react';
import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { AppText } from '@/components';
import { useLanguageStore } from '@/store/languageStore';
import { useColors } from '@/theme';
import { HeaderBackButton } from './HeaderBackButton';

/** Shared native header: our own title (correct font + line height) and back button. */
export function useStackScreenOptions(): NativeStackNavigationOptions {
  const colors = useColors();
  const isRTL = useLanguageStore(s => s.isRTL);

  return useMemo<NativeStackNavigationOptions>(
    () => ({
      headerShadowVisible: false,
      headerStyle: { backgroundColor: colors.background },
      headerTintColor: colors.text,
      headerTitleAlign: 'center',
      headerBackVisible: false,
      headerTitle: ({ children }) => (
        <AppText variant="h3" numberOfLines={1} align="center">
          {children}
        </AppText>
      ),
      // Native headers don't know the app's direction, so in Urdu the button moves to the right.
      headerLeft: isRTL ? () => null : () => <HeaderBackButton />,
      headerRight: isRTL ? () => <HeaderBackButton /> : undefined,
      contentStyle: { backgroundColor: colors.background },
      animation: isRTL ? 'slide_from_left' : 'slide_from_right',
    }),
    [colors, isRTL],
  );
}
