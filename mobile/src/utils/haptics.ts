import { trigger } from 'react-native-haptic-feedback';

const options = { enableVibrateFallback: false, ignoreAndroidSystemSettings: false };

/** Light, consistent haptics. Respects the system setting; silent where unsupported. */
export const haptics = {
  /** Selecting an item (ingredient tile, chip). */
  select: () => trigger('selection', options),
  /** A small confirmation (favorite added, step done). */
  light: () => trigger('impactLight', options),
  /** Something bigger happened (shake → new dish, recipe finished). */
  success: () => trigger('notificationSuccess', options),
};
