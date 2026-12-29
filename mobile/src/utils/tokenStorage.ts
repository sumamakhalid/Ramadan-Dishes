import * as Keychain from 'react-native-keychain';

/** The Sanctum token lives in the iOS Keychain / Android Keystore, never in AsyncStorage. */
const SERVICE = 'com.ramadandishes.auth';

export const tokenStorage = {
  async get(): Promise<string | null> {
    try {
      const credentials = await Keychain.getGenericPassword({ service: SERVICE });
      return credentials ? credentials.password : null;
    } catch {
      return null;
    }
  },
  async set(token: string): Promise<void> {
    await Keychain.setGenericPassword('token', token, {
      service: SERVICE,
      accessible: Keychain.ACCESSIBLE.AFTER_FIRST_UNLOCK,
    });
  },
  async clear(): Promise<void> {
    try {
      await Keychain.resetGenericPassword({ service: SERVICE });
    } catch {
      // ignore
    }
  },
};
