import AsyncStorage from '@react-native-async-storage/async-storage';

/** All AsyncStorage keys used by the app, in one place. */
export const StorageKeys = {
  language: 'rd.language',
  suggestionHistory: 'rd.suggestionHistory',
  cachedUser: 'rd.cachedUser',
  guestRecentDishIds: 'rd.guestRecentDishIds',
  kitchen: 'rd.kitchen',
  recentSearches: 'rd.recentSearches',
  settings: 'rd.settings',
  interests: 'rd.interests',
  aboutYou: 'rd.aboutYou',
  personalDetails: 'rd.personalDetails',
  setupStep: 'rd.setupStep',
  answersUnsent: 'rd.answersUnsent',
  preparedFor: 'rd.preparedFor',
} as const;

export const storage = {
  async getString(key: string): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(key);
    } catch {
      return null;
    }
  },
  async setString(key: string, value: string): Promise<void> {
    try {
      await AsyncStorage.setItem(key, value);
    } catch {
      // Persisting preferences is best-effort; the app keeps working in memory.
    }
  },
  async getJSON<T>(key: string): Promise<T | null> {
    const raw = await storage.getString(key);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },
  setJSON(key: string, value: unknown): Promise<void> {
    return storage.setString(key, JSON.stringify(value));
  },
  async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch {
      // ignore
    }
  },
};
