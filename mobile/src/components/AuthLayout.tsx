import React from 'react';
import { Keyboard, KeyboardAvoidingView, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKeyboardOffset } from '@/hooks/useKeyboardOffset';
import { makeStyles, radius, spacing, useColors } from '@/theme';
import { AppText } from './AppText';
import { Logo } from './Logo';
import { StatusBarIcons } from './StatusBarIcons';

interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  /** A coloured block with the logo at the top (Login). */
  illustration?: boolean;
  /** Rendered at the very bottom (e.g. "Don't have an account? Sign Up"). */
  footer?: React.ReactNode;
  /** Screens inside a stack header pass false so the inset isn't doubled. */
  topInset?: boolean;
  testID?: string;
}

/** Shared shell for the auth screens: keyboard-aware scrolling and tap-outside to dismiss the keyboard. */
export function AuthLayout({
  title,
  subtitle,
  children,
  illustration,
  footer,
  topInset = true,
  testID,
}: AuthLayoutProps) {
  const styles = useStyles();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const keyboardOffset = useKeyboardOffset(!topInset);
  const onSun = illustration ? { color: colors.onSun } : undefined;

  const heading = (
    <>
      <AppText variant={illustration ? 'display' : 'h1'} style={onSun} accessibilityRole="header">
        {title}
      </AppText>
      {subtitle ? (
        <AppText variant="body" color="textSecondary" style={[styles.subtitle, onSun]}>
          {subtitle}
        </AppText>
      ) : null}
    </>
  );

  return (
    <SafeAreaView style={styles.root} edges={['bottom']} testID={testID}>
      {illustration ? <StatusBarIcons on={colors.onSun} /> : null}
      <KeyboardAvoidingView style={styles.root} behavior="padding" keyboardVerticalOffset={keyboardOffset}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          bounces={!illustration}
          showsVerticalScrollIndicator={false}>
          <Pressable onPress={Keyboard.dismiss} accessible={false} style={styles.flex}>
            {illustration ? (
              <View style={[styles.block, { paddingTop: insets.top + spacing.xl }]}>
                <View style={[styles.dot, styles.dotOne]} />
                <View style={[styles.dot, styles.dotTwo]} />
                <View style={styles.logo}>
                  <Logo size={76} />
                </View>
                {heading}
              </View>
            ) : null}

            <View style={[styles.body, topInset && !illustration && { paddingTop: insets.top + spacing.xl }]}>
              {illustration ? null : heading}
              <View style={styles.form}>{children}</View>
            </View>

            {footer ? <View style={styles.footer}>{footer}</View> : null}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const useStyles = makeStyles(colors => ({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flexGrow: 1 },
  content: { flexGrow: 1, paddingBottom: spacing.xl },
  block: {
    backgroundColor: colors.sun,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    paddingHorizontal: spacing.xxl,
    paddingBottom: spacing.xxl,
    overflow: 'hidden',
  },
  // Two plates of colour in the corner.
  dot: { position: 'absolute', borderRadius: 999 },
  dotOne: { width: 190, height: 190, right: -60, top: -40, backgroundColor: '#F7B32B' },
  dotTwo: { width: 84, height: 84, right: 104, top: 72, backgroundColor: colors.pink },
  logo: {
    alignSelf: 'flex-start',
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  body: { paddingHorizontal: spacing.xxl, paddingTop: spacing.md },
  subtitle: { marginTop: spacing.sm },
  form: { marginTop: spacing.lg, gap: spacing.lg },
  footer: { marginTop: 'auto', paddingTop: spacing.xl, paddingHorizontal: spacing.xl, alignItems: 'center' },
}));
