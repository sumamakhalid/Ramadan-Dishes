import React, { useEffect, useRef } from 'react';
import { Animated, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CircleAlert, CircleCheck, Info, LucideIcon } from 'lucide-react-native';
import { ToastType, useToastStore } from '@/store/toastStore';
import { Colors, makeStyles, radius, spacing, useColors, useShadows } from '@/theme';
import { AppText } from './AppText';
import { Icon } from './Icon';
import { Row } from './Row';

const makeToastStyle = (colors: Colors): Record<ToastType, { bg: string; fg: string; icon: LucideIcon }> => ({
  success: { bg: colors.lime, fg: colors.onLime, icon: CircleCheck },
  error: { bg: colors.primary, fg: colors.onPrimary, icon: CircleAlert },
  info: { bg: colors.ink, fg: colors.onInk, icon: Info },
});

/**
 * Renders the current toast (see store/toastStore) at the top of the screen.
 * Mount once, above the navigator. Tap to dismiss.
 */
export function ToastHost() {
  const styles = useStyles();
  const colors = useColors();
  const shadows = useShadows();
  const current = useToastStore(s => s.current);
  const hide = useToastStore(s => s.hide);
  const insets = useSafeAreaInsets();
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!current) {
      return;
    }
    anim.setValue(0);
    Animated.spring(anim, { toValue: 1, useNativeDriver: true, friction: 8 }).start();

    const timer = setTimeout(() => {
      Animated.timing(anim, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => hide());
    }, current.duration);

    return () => clearTimeout(timer);
  }, [current, anim, hide]);

  if (!current) {
    return null;
  }

  const { bg, fg, icon } = makeToastStyle(colors)[current.type];

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        styles.wrapper,
        { top: insets.top + spacing.sm },
        { opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [-24, 0] }) }] },
      ]}>
      <Pressable
        onPress={hide}
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        style={[styles.toast, { backgroundColor: bg }, shadows.lg]}
        testID={`toast-${current.type}`}>
        <Row gap={spacing.sm} align="center">
          <Icon icon={icon} color={fg} size={20} />
          <AppText variant="bodySmall" weight="semibold" style={[styles.text, { color: fg }]}>
            {current.message}
          </AppText>
          {current.action ? (
            <Pressable
              onPress={() => {
                current.action?.onPress();
                hide();
              }}
              hitSlop={10}
              accessibilityRole="button"
              style={styles.action}
              testID="toast-action">
              <AppText variant="bodySmall" weight="bold" style={{ color: fg }}>
                {current.action.label}
              </AppText>
            </Pressable>
          ) : null}
        </Row>
      </Pressable>
    </Animated.View>
  );
}

const useStyles = makeStyles(() => ({
  wrapper: { position: 'absolute', left: spacing.lg, right: spacing.lg, zIndex: 1000, elevation: 1000 },
  toast: { borderRadius: radius.card, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  text: { flex: 1 },
  action: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radius.sm,
    backgroundColor: 'rgba(128,128,128,0.28)',
  },
}));
