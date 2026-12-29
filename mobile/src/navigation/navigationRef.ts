import { CommonActions, createNavigationContainerRef } from '@react-navigation/native';
import type { RootStackParamList } from './types';

/** Lets non-component code (e.g. the API client's 401 handler) navigate. */
export const navigationRef = createNavigationContainerRef<RootStackParamList>();

export function resetTo(name: keyof RootStackParamList) {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(CommonActions.reset({ index: 0, routes: [{ name }] }));
  }
}
