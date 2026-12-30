const mockSaved: Record<string, string> = {};
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: async (key: string) => mockSaved[key] ?? null,
    setItem: async (key: string, value: string) => {
      mockSaved[key] = value;
    },
    removeItem: async (key: string) => {
      delete mockSaved[key];
    },
  },
}));

let mockToken: string | null = null;
jest.mock('../src/utils/tokenStorage', () => ({
  tokenStorage: {
    get: async () => mockToken,
    set: async (token: string) => {
      mockToken = token;
    },
    clear: async () => {
      mockToken = null;
    },
  },
}));
jest.mock('../src/utils/googleAuth', () => ({ signOutOfGoogle: async () => {} }));

jest.mock('../src/api/client', () => ({ configureAuth: () => {} }));
jest.mock('../src/api/queryClient', () => ({
  queryClient: { invalidateQueries: jest.fn(), removeQueries: jest.fn(), resetQueries: jest.fn() },
}));

const mockGetMe = jest.fn();
jest.mock('../src/api/endpoints', () => ({
  authApi: { logout: async () => null },
  profileApi: { getMe: () => mockGetMe(), saveAnswers: async () => null },
}));

import { useAuthStore } from '../src/store/authStore';
import { useSetupStore } from '../src/store/setupStore';

const user = { id: 1, name: 'Test Cook', email: 'cook@example.com', avatar_url: null, has_password: true };
const status = () => useAuthStore.getState().status;
const settle = () => new Promise<void>(resolve => setTimeout(resolve, 20));

beforeEach(() => {
  Object.keys(mockSaved).forEach(key => delete mockSaved[key]);
  mockToken = null;
  mockGetMe.mockReset();
  useAuthStore.setState({ status: 'loading', user: null, token: null });
});

it('opens the app without an account and without questions', async () => {
  await useAuthStore.getState().bootstrap();
  expect(status()).toBe('guest');
  expect(useSetupStore.getState().step).toBeNull();
  expect(mockGetMe).not.toHaveBeenCalled();
});

it('shows login only when someone asks for it, and lets them go back', async () => {
  await useAuthStore.getState().bootstrap();
  useAuthStore.getState().leaveGuestMode();
  expect(status()).toBe('unauthenticated');
  useAuthStore.getState().continueAsGuest();
  expect(status()).toBe('guest');
});

describe('with a saved account', () => {
  beforeEach(() => {
    mockToken = 'token';
    mockSaved['rd.cachedUser'] = JSON.stringify(user);
  });

  it('opens straight away while the server is still waking up, then updates the profile', async () => {
    let answer: (value: unknown) => void = () => {};
    mockGetMe.mockReturnValue(
      new Promise(resolve => {
        answer = resolve;
      }),
    );
    await useAuthStore.getState().bootstrap();
    expect(status()).toBe('authenticated');
    expect(useAuthStore.getState().user?.name).toBe('Test Cook');

    answer({ ...user, name: 'New Name' });
    await settle();
    expect(useAuthStore.getState().user?.name).toBe('New Name');
  });

  it('stays logged in when there is no internet', async () => {
    mockGetMe.mockRejectedValue(new Error('offline'));
    await useAuthStore.getState().bootstrap();
    await settle();
    expect(status()).toBe('authenticated');
  });

  it('keeps the recipes open when the login has expired or someone logs out', async () => {
    mockGetMe.mockImplementation(async () => {
      useAuthStore.getState().handleUnauthorized();
      throw new Error('401');
    });
    await useAuthStore.getState().bootstrap();
    await settle();
    expect(status()).toBe('guest');
    expect(mockToken).toBeNull();

    useAuthStore.setState({ status: 'authenticated', token: 'token' });
    await useAuthStore.getState().logout();
    expect(status()).toBe('guest');
  });
});
