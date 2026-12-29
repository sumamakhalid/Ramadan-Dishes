import { create } from 'zustand';
import { configureAuth } from '@/api/client';
import { authApi, profileApi } from '@/api/endpoints';
import { ApiError } from '@/api/errors';
import { queryClient } from '@/api/queryClient';
import { whenAnswersChange } from '@/store/answerOwner';
import { continueAnswers, forgetAnswers, loadAnswers, sendAnswers, startAnswers } from '@/store/answers';
import { useSetupStore, wasAsked } from '@/store/setupStore';
import type { AuthPayload, LoginInput, RegisterInput, SavedAnswers, User } from '@/types/api';
import { StorageKeys, storage } from '@/utils/storage';
import { signOutOfGoogle } from '@/utils/googleAuth';
import { tokenStorage } from '@/utils/tokenStorage';

export type AuthStatus = 'loading' | 'authenticated' | 'guest' | 'unauthenticated';

interface AuthState {
  status: AuthStatus;
  user: User | null;
  token: string | null;
  isGuest: boolean;
  /** Set when a 401 signed the user out, so Login can explain why. */
  sessionExpired: boolean;

  bootstrap: () => Promise<void>;
  login: (input: LoginInput) => Promise<User>;
  register: (input: RegisterInput) => Promise<User>;
  googleLogin: (idToken: string) => Promise<User>;
  logout: () => Promise<void>;
  /** Deletes the account on the server, then signs out locally. Throws if the server call fails. */
  deleteAccount: () => Promise<void>;
  continueAsGuest: () => Promise<void>;
  /** Guest wants to log in or sign up: show the auth screens. */
  leaveGuestMode: () => Promise<void>;
  setUser: (user: User) => void;
  /** Called by the API client when a token is rejected. */
  handleUnauthorized: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  status: 'loading',
  user: null,
  token: null,
  isGuest: false,
  sessionExpired: false,

  bootstrap: async () => {
    const token = await tokenStorage.get();

    if (!token) {
      await loadAnswers(null);
      const guest = (await storage.getString(StorageKeys.guestMode)) === '1';
      set({ status: guest ? 'guest' : 'unauthenticated', isGuest: guest });
      return;
    }

    set({ token });

    try {
      const user = await profileApi.getMe();
      await applySession(user, token);
    } catch (error) {
      if (error instanceof ApiError && error.isNetworkError) {
        // Offline at launch: trust the stored token and the last known profile.
        const cached = await storage.getJSON<User>(StorageKeys.cachedUser);
        if (cached) {
          await loadAnswers(cached.id);
          set({ status: 'authenticated', user: cached, isGuest: false });
          return;
        }
      }
      await clearSession();
      set({ status: 'unauthenticated' });
    }
  },

  login: async input => finishAuth(await authApi.login(input)),

  register: async input => finishAuth(await authApi.register(input), true),

  // Phase 6 wires the native Google Sign-In SDK; this exchanges its ID token for our token.
  googleLogin: async idToken => {
    const payload = await authApi.googleLogin(idToken);
    return finishAuth(payload, payload.is_new);
  },

  logout: async () => {
    if (get().token) {
      try {
        await authApi.logout();
      } catch {
        // Token may already be invalid or we may be offline; sign out locally regardless.
      }
    }
    await signOutOfGoogle();
    await clearSession();
    // A full reset: nothing cached from this account should survive into the next session.
    queryClient.clear();
    set({ status: 'unauthenticated' });
  },

  deleteAccount: async () => {
    await profileApi.deleteAccount();
    await forgetAnswers();
    await signOutOfGoogle();
    await clearSession();
    queryClient.clear();
    set({ status: 'unauthenticated' });
  },

  continueAsGuest: async () => {
    await storage.setString(StorageKeys.guestMode, '1');
    // Someone who went to login without answering, but has no account after all.
    if (!(await wasAsked())) {
      useSetupStore.getState().start();
    }
    set({ status: 'guest', isGuest: true, user: null, token: null, sessionExpired: false });
  },

  leaveGuestMode: async () => {
    await storage.remove(StorageKeys.guestMode);
    set({ status: 'unauthenticated', isGuest: false });
  },

  setUser: user => {
    set({ user });
    storage.setJSON(StorageKeys.cachedUser, user);
  },

  handleUnauthorized: () => {
    if (get().status !== 'authenticated') {
      return;
    }
    clearSession().then(() => set({ status: 'unauthenticated', sessionExpired: true }));
  },
}));

/** After login/register/google. */
async function finishAuth(payload: AuthPayload, isNew = false): Promise<User> {
  await applySession(payload.user, payload.token, isNew ? startAnswers : continueAnswers);
  return payload.user;
}

async function applySession(
  user: User,
  token: string,
  prepareAnswers = loadAnswers as (userId: number, fromAccount?: SavedAnswers | null) => Promise<void>,
) {
  await tokenStorage.set(token);
  await storage.remove(StorageKeys.guestMode);
  await storage.setJSON(StorageKeys.cachedUser, user);
  // Before the session starts, so Home doesn't flash by before the questions.
  await prepareAnswers(user.id, user.answers);

  useAuthStore.setState({ status: 'authenticated', user, token, isGuest: false, sessionExpired: false });
  sendAnswers();
  // Anything cached as a guest (is_favorite flags, etc.) must be refetched.
  queryClient.invalidateQueries();
}

async function clearSession() {
  await tokenStorage.clear();
  await storage.remove(StorageKeys.cachedUser);
  await storage.remove(StorageKeys.guestMode);
  await loadAnswers(null);
  useAuthStore.setState({ user: null, token: null, isGuest: false });
  // Drop user-specific data (favorites); public content can stay cached.
  queryClient.removeQueries({ queryKey: ['favorites'] });
  queryClient.removeQueries({ queryKey: ['favoriteIds'] });
  queryClient.removeQueries({ queryKey: ['myDishes'] });
  queryClient.removeQueries({ queryKey: ['me'] });
}

configureAuth({
  getToken: () => useAuthStore.getState().token,
  onUnauthorized: () => useAuthStore.getState().handleUnauthorized(),
});

// While logging in there is no session yet; applySession sends them then.
whenAnswersChange(() => {
  if (useAuthStore.getState().status === 'authenticated') {
    sendAnswers();
  }
});

export const selectIsLoggedIn = (s: AuthState) => s.status === 'authenticated';
