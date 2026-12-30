import { create } from 'zustand';
import { configureAuth } from '@/api/client';
import { authApi, profileApi } from '@/api/endpoints';
import { queryClient } from '@/api/queryClient';
import i18n from '@/i18n';
import { whenAnswersChange } from '@/store/answerOwner';
import { continueAnswers, forgetAnswers, loadAnswers, sendAnswers, startAnswers } from '@/store/answers';
import { toast } from '@/store/toastStore';
import type { AuthPayload, LoginInput, RegisterInput, SavedAnswers, User } from '@/types/api';
import { StorageKeys, storage } from '@/utils/storage';
import { signOutOfGoogle } from '@/utils/googleAuth';
import { tokenStorage } from '@/utils/tokenStorage';

/** 'guest' is the normal state without an account; 'unauthenticated' only while the login screens are open. */
export type AuthStatus = 'loading' | 'authenticated' | 'guest' | 'unauthenticated';

interface AuthState {
  status: AuthStatus;
  user: User | null;
  token: string | null;

  bootstrap: () => Promise<void>;
  login: (input: LoginInput) => Promise<User>;
  register: (input: RegisterInput) => Promise<User>;
  googleLogin: (idToken: string) => Promise<User>;
  logout: () => Promise<void>;
  /** Deletes the account on the server, then signs out locally. Throws if the server call fails. */
  deleteAccount: () => Promise<void>;
  /** Back from the login screens to the app, without an account. */
  continueAsGuest: () => void;
  /** Guest wants to log in or sign up: show the auth screens. */
  leaveGuestMode: () => void;
  setUser: (user: User) => void;
  /** Called by the API client when a token is rejected. */
  handleUnauthorized: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  status: 'loading',
  user: null,
  token: null,

  bootstrap: async () => {
    const token = await tokenStorage.get();

    if (!token) {
      await loadAnswers(null);
      set({ status: 'guest' });
      return;
    }

    set({ token });

    // The server can take a minute to wake up, so open with the last known profile and check it meanwhile.
    const cached = await storage.getJSON<User>(StorageKeys.cachedUser);
    if (cached) {
      await loadAnswers(cached.id);
      set({ status: 'authenticated', user: cached });
      refreshUser(token);
      return;
    }

    try {
      const user = await profileApi.getMe();
      await applySession(user, token);
    } catch {
      await clearSession();
      set({ status: 'guest' });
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
    set({ status: 'guest' });
    // A full reset: nothing cached from this account should survive into the next session.
    queryClient.resetQueries();
  },

  deleteAccount: async () => {
    await profileApi.deleteAccount();
    await forgetAnswers();
    await signOutOfGoogle();
    await clearSession();
    set({ status: 'guest' });
    queryClient.resetQueries();
  },

  continueAsGuest: () => set({ status: 'guest' }),

  leaveGuestMode: () => set({ status: 'unauthenticated' }),

  setUser: user => {
    set({ user });
    storage.setJSON(StorageKeys.cachedUser, user);
  },

  handleUnauthorized: () => {
    if (get().status !== 'authenticated') {
      return;
    }
    // The recipes stay open; logging in again is up to them.
    clearSession().then(() => {
      set({ status: 'guest' });
      toast.info(i18n.t('auth.sessionExpired'));
    });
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
  await storage.setJSON(StorageKeys.cachedUser, user);
  // Before the session starts, so Home doesn't flash by before the questions.
  await prepareAnswers(user.id, user.answers);

  useAuthStore.setState({ status: 'authenticated', user, token });
  sendAnswers();
  // Anything cached as a guest (is_favorite flags, etc.) must be refetched.
  queryClient.invalidateQueries();
}

/** Updates the profile and answers shown since launch. A rejected token is handled by the API client. */
async function refreshUser(token: string) {
  try {
    const user = await profileApi.getMe();
    if (useAuthStore.getState().token === token) {
      useAuthStore.getState().setUser(user);
      await loadAnswers(user.id, user.answers);
      sendAnswers();
    }
  } catch {
    // Offline or still waking up: the last known profile stays.
  }
}

async function clearSession() {
  await tokenStorage.clear();
  await storage.remove(StorageKeys.cachedUser);
  await loadAnswers(null);
  useAuthStore.setState({ user: null, token: null });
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
