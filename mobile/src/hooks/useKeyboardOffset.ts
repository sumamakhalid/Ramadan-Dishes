import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const HEADER_HEIGHT = Platform.OS === 'ios' ? 44 : 56;

/**
 * keyboardVerticalOffset for a KeyboardAvoidingView. Android draws edge to edge,
 * so the window no longer shrinks for the keyboard there and behavior="padding"
 * is needed on both platforms.
 */
export function useKeyboardOffset(belowHeader: boolean) {
  const { top } = useSafeAreaInsets();
  return belowHeader ? top + HEADER_HEIGHT : 0;
}
