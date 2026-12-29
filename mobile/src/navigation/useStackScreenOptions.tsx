import React, { useMemo } from 'react';
import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { AppText } from '@/components';
import { useColors } from '@/theme';
import { HeaderBackButton } from './HeaderBackButton';

/** Shared native header: our own title (correct font + line height) and back button. */
export function useStackScreenOptions(): NativeStackNavigationOptions {
  const colors = useColors();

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
      headerLeft: () => <HeaderBackButton />,
      contentStyle: { backgroundColor: colors.background },
      animation: 'slide_from_right',
    }),
    [colors],
  );
}
