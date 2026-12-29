import { Platform } from 'react-native';
import Config from 'react-native-config';

/**
 * API base URL from .env (react-native-config).
 * API_BASE_URL_ANDROID lets the Android emulator (10.0.2.2) and the iOS
 * simulator (127.0.0.1) share one .env file.
 */
const androidOverride = Platform.OS === 'android' ? Config.API_BASE_URL_ANDROID : undefined;

export const API_BASE_URL = (androidOverride || Config.API_BASE_URL || 'http://127.0.0.1:8000/api/v1').replace(
  /\/+$/,
  '',
);

/** The free Render server sleeps when idle and takes about a minute to wake. */
export const API_TIMEOUT_MS = 75_000;

/** Google Sign-In client IDs (react-native-config). Empty means "not configured". */
export const GOOGLE_WEB_CLIENT_ID = Config.GOOGLE_WEB_CLIENT_ID?.trim() || '';
export const GOOGLE_IOS_CLIENT_ID = Config.GOOGLE_IOS_CLIENT_ID?.trim() || '';

/** Public privacy policy page, served by the backend next to the API. */
export const PRIVACY_URL = `${API_BASE_URL.replace(/\/api\/v\d+$/, '')}/privacy`;

/** Store page for "Rate us". */
export const RATE_APP_URL = Config.RATE_APP_URL?.trim() || '';

/** Shows Ask the Chef on Home. It answers once the server has an AI key. */
export const ASSISTANT_ENABLED: boolean = true;
