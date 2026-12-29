import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { QueryClient, onlineManager } from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { ApiError } from './errors';

/** How long cached content (recipes, categories, favorites…) is kept for offline use. */
export const CACHE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

const isServerWaking = (error: unknown) =>
  error instanceof ApiError && error.status !== null && [502, 503, 504].includes(error.status);

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      // Must be at least CACHE_MAX_AGE, or entries are dropped before they can be persisted.
      gcTime: CACHE_MAX_AGE,
      // Try the network even when offline: cached data stays visible, and screens
      // without cached data show a "no internet" error instead of loading forever.
      networkMode: 'offlineFirst',
      // One retry for flaky mobile networks, but never for 4xx or offline (they won't change).
      // A sleeping server gets longer: it answers 502/503 for up to a minute while it wakes.
      retry: (failureCount, error) =>
        isServerWaking(error)
          ? failureCount < 8
          : failureCount < 1 &&
            !(error instanceof ApiError && (error.isNetworkError || (error.status !== null && error.status < 500))),
      retryDelay: (failureCount, error) => (isServerWaking(error) ? 8000 : Math.min(1000 * 2 ** failureCount, 30_000)),
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
      // Fail straight away when offline (and say so) instead of silently queueing.
      networkMode: 'always',
    },
  },
});

/** The cache is saved to AsyncStorage. */
export const queryPersister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: 'rd.queryCache',
  throttleTime: 2000,
});

/**
 * Keep every query that has data. A refetch that fails offline marks the query
 * as "error" but keeps its data; filtering on status === 'success' would drop
 * it from the saved cache on the next offline launch. One-off random picks are
 * not worth restoring.
 */
export const shouldPersistQuery = (query: { state: { data?: unknown }; queryKey: readonly unknown[] }) =>
  query.state.data !== undefined && query.queryKey[0] !== 'randomDish';

// React Query's online state follows the device's connection, so queries
// refetch automatically when the connection comes back.
onlineManager.setEventListener(setOnline => NetInfo.addEventListener(state => setOnline(state.isConnected !== false)));
