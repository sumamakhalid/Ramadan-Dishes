import { Appearance } from 'react-native';
import { create } from 'zustand';
import { StorageKeys, storage } from '@/utils/storage';

/** "system" follows the phone's dark mode setting. */
export type ThemeMode = 'system' | 'light' | 'dark';

const THEME_MODES: ThemeMode[] = ['system', 'light', 'dark'];

interface Settings {
  /** Placeholder for future push notifications; stored locally only. */
  notifications: boolean;
  themeMode: ThemeMode;
}

interface SettingsState extends Settings {
  hydrate: () => Promise<void>;
  setNotifications: (value: boolean) => void;
  setThemeMode: (mode: ThemeMode) => void;
}

/**
 * Applies the mode app-wide: useColorScheme() (and so the app's palette) and
 * native dialogs follow it. "unspecified" hands control back to the system.
 */
function applyThemeMode(mode: ThemeMode) {
  Appearance.setColorScheme(mode === 'system' ? 'unspecified' : mode);
}

export const useSettingsStore = create<SettingsState>((set, get) => {
  const persist = () => {
    const { notifications, themeMode } = get();
    storage.setJSON(StorageKeys.settings, { notifications, themeMode });
  };

  return {
    notifications: true,
    themeMode: 'system',
    hydrate: async () => {
      const saved = await storage.getJSON<Partial<Settings>>(StorageKeys.settings);
      if (saved && typeof saved.notifications === 'boolean') {
        set({ notifications: saved.notifications });
      }
      if (saved?.themeMode && THEME_MODES.includes(saved.themeMode)) {
        set({ themeMode: saved.themeMode });
      }
      applyThemeMode(get().themeMode);
    },
    setNotifications: notifications => {
      set({ notifications });
      persist();
    },
    setThemeMode: themeMode => {
      set({ themeMode });
      applyThemeMode(themeMode);
      persist();
    },
  };
});
