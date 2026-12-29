import React from 'react';
import { RefreshControlProps, ScrollView, StatusBar, StyleProp, View, ViewStyle } from 'react-native';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';
import { makeStyles, spacing, useColors, useIsDark } from '@/theme';

interface ScreenContainerProps {
  children: React.ReactNode;
  /** Wrap content in a ScrollView. */
  scroll?: boolean;
  /** Apply the standard horizontal padding. */
  padded?: boolean;
  edges?: Edge[];
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  refreshControl?: React.ReactElement<RefreshControlProps>;
  /** Rendered below the scroll area (e.g. a sticky button). */
  footer?: React.ReactNode;
  backgroundColor?: string;
}

/** Safe-area aware screen with the app background. */
export function ScreenContainer({
  children,
  scroll,
  padded = true,
  edges = ['top', 'bottom'],
  style,
  contentStyle,
  refreshControl,
  footer,
  backgroundColor: backgroundColorProp,
}: ScreenContainerProps) {
  const colors = useColors();
  const backgroundColor = backgroundColorProp ?? colors.background;
  const isDark = useIsDark();
  const styles = useStyles();
  const padding = padded ? styles.padded : null;

  return (
    <SafeAreaView edges={edges} style={[styles.root, { backgroundColor }, style]}>
      {/* Android is edge-to-edge on RN 0.88: the background shows behind the status bar. */}
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      {scroll ? (
        <ScrollView
          contentContainerStyle={[padding, styles.scrollContent, contentStyle]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={refreshControl}>
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.root, padding, contentStyle]}>{children}</View>
      )}
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

const useStyles = makeStyles(colors => ({
  root: { flex: 1 },
  padded: { paddingHorizontal: spacing.lg },
  scrollContent: { paddingBottom: spacing.xxxl, flexGrow: 1 },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    backgroundColor: colors.background,
  },
}));
