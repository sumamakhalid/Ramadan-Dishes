import axios, { AxiosRequestConfig } from 'axios';
import { API_BASE_URL, API_TIMEOUT_MS } from '@/config/env';
import { getLanguage } from '@/store/languageStore';
import type { ApiEnvelope, Paginated } from '@/types/api';
import { toApiError } from './errors';

/*
 * The auth store registers these at startup. Keeping them as injectable
 * callbacks avoids an import cycle (store -> endpoints -> client -> store).
 */
let getToken: () => string | null = () => null;
let onUnauthorized: () => void = () => {};

export function configureAuth(handlers: { getToken: () => string | null; onUnauthorized: () => void }) {
  getToken = handlers.getToken;
  onUnauthorized = handlers.onUnauthorized;
}

export const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT_MS,
  headers: { Accept: 'application/json' },
});

http.interceptors.request.use(config => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  config.headers['Accept-Language'] = getLanguage();
  return config;
});

http.interceptors.response.use(
  response => response,
  error => {
    const apiError = toApiError(error);
    const url: string = error?.config?.url ?? '';

    // A 401 from a request that carried a token means the session is gone.
    // Login/Google failures also return 401 but must not log anyone out.
    if (apiError.isUnauthorized && error?.config?.headers?.Authorization && !url.startsWith('/auth/')) {
      onUnauthorized();
    }

    return Promise.reject(apiError);
  },
);

/** Unwraps { success, message, data } and returns `data`. */
export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await http.request<ApiEnvelope<T>>(config);
  return response.data.data;
}

/** Like request() but also returns the server's (translated) message. */
export async function requestWithMessage<T>(config: AxiosRequestConfig): Promise<{ data: T; message: string }> {
  const response = await http.request<ApiEnvelope<T>>(config);
  return { data: response.data.data, message: response.data.message };
}

/** For paginated endpoints: returns items plus pagination meta. */
export async function requestPage<T>(config: AxiosRequestConfig): Promise<Paginated<T>> {
  const response = await http.request<ApiEnvelope<T[]>>(config);
  const { data, meta } = response.data;

  return {
    items: data,
    meta: meta ?? { current_page: 1, last_page: 1, per_page: data.length, total: data.length, from: null, to: null },
  };
}
