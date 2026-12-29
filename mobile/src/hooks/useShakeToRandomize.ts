import { useCallback, useRef } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import RNShake from 'react-native-shake';
import { haptics } from '@/utils/haptics';

/** Shake force needed, in g. The library default (1.33) misses a normal hand shake on some phones. */
const SENSITIVITY = 1.1;

/** One shake = one call; ignore the rest of the motion for this long. */
const COOLDOWN_MS = 1200;

/**
 * Calls `onShake` when the phone is shaken, only while the calling screen is
 * focused and `enabled` is true (e.g. not while a new dish is loading).
 */
export function useShakeToRandomize(onShake: () => void, enabled = true) {
  const last = useRef(0);
  const latest = useRef(onShake);
  latest.current = onShake;

  useFocusEffect(
    useCallback(() => {
      if (!enabled) {
        return;
      }
      RNShake.configure(SENSITIVITY);
      const subscription = RNShake.addListener(() => {
        const now = Date.now();
        if (now - last.current < COOLDOWN_MS) {
          return;
        }
        last.current = now;
        haptics.success();
        latest.current();
      });
      return () => subscription.remove();
    }, [enabled]),
  );
}
