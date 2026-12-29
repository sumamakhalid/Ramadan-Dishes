import { Platform } from 'react-native';
import {
  GoogleSignin,
  isCancelledResponse,
  isErrorWithCode,
  isSuccessResponse,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { GOOGLE_IOS_CLIENT_ID, GOOGLE_WEB_CLIENT_ID } from '@/config/env';

/** A Google sign-in failure with a translation key for the user-facing message. */
export class GoogleSignInError extends Error {
  constructor(readonly messageKey: string, detail?: string) {
    super(detail ?? messageKey);
    this.name = 'GoogleSignInError';
  }
}

let configured = false;

export const isGoogleConfigured = () => !!GOOGLE_WEB_CLIENT_ID && (Platform.OS !== 'ios' || !!GOOGLE_IOS_CLIENT_ID);

function ensureConfigured() {
  if (!isGoogleConfigured()) {
    throw new GoogleSignInError('errors.googleNotConfigured');
  }
  if (!configured) {
    GoogleSignin.configure({
      // The ID token's audience is the *web* client ID; the backend checks it.
      webClientId: GOOGLE_WEB_CLIENT_ID,
      iosClientId: GOOGLE_IOS_CLIENT_ID || undefined,
      scopes: ['email', 'profile'],
    });
    configured = true;
  }
}

/**
 * Opens the Google account picker and returns the ID token,
 * or null when the user cancels (which should be silent).
 */
export async function getGoogleIdToken(): Promise<string | null> {
  ensureConfigured();

  try {
    if (Platform.OS === 'android') {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    }

    const response = await GoogleSignin.signIn();

    if (isCancelledResponse(response)) {
      return null;
    }
    if (!isSuccessResponse(response) || !response.data.idToken) {
      throw new GoogleSignInError('errors.googleFailed', 'No ID token returned');
    }

    return response.data.idToken;
  } catch (error) {
    if (error instanceof GoogleSignInError) {
      throw error;
    }
    if (isErrorWithCode(error)) {
      switch (error.code) {
        case statusCodes.SIGN_IN_CANCELLED:
          return null;
        case statusCodes.IN_PROGRESS:
          return null;
        case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
          throw new GoogleSignInError('errors.playServices', error.message);
      }
    }
    throw new GoogleSignInError('errors.googleFailed', error instanceof Error ? error.message : String(error));
  }
}

/** Signs out of the Google session too, so the account picker appears next time. */
export async function signOutOfGoogle() {
  if (!configured) {
    return;
  }
  try {
    await GoogleSignin.signOut();
  } catch {
    // Not signed in with Google; nothing to do.
  }
}
