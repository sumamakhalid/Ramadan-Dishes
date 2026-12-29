const mockSaved: Record<string, string> = {};
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: async (key: string) => mockSaved[key] ?? null,
    setItem: async (key: string, value: string) => {
      mockSaved[key] = value;
    },
  },
}));

import { useBootStore } from '../src/store/bootStore';
import { useSetupStore } from '../src/store/setupStore';

describe('onboarding', () => {
  it('is shown on the first opening and remembered once finished', async () => {
    await useBootStore.getState().hydrate();
    expect(useBootStore.getState().onboardingDone).toBe(false);

    useBootStore.getState().finishOnboarding();
    expect(useBootStore.getState().onboardingDone).toBe(true);
    expect(useSetupStore.getState().step).toBe('interests');

    // The next time the app opens.
    useBootStore.setState({ onboardingDone: false });
    await useBootStore.getState().hydrate();
    expect(useBootStore.getState().onboardingDone).toBe(true);
  });
});
