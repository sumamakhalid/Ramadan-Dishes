import { API_BASE_URL } from '@/config/env';

const LOCAL_HOST = /^(https?:\/\/)(localhost|127\.0\.0\.1)(:\d+)?/i;
const apiOrigin = API_BASE_URL.match(/^https?:\/\/[^/]+/i)?.[0] ?? null;

/**
 * The backend builds image URLs from its APP_URL (often http://localhost:8000).
 * That host means "this device" on an Android emulator or a phone, so in
 * development we point local-host image URLs at the same host the API uses
 * (10.0.2.2 on the emulator, the LAN IP on a phone). Production URLs are untouched.
 */
export function resolveImageUrl(url: string | null | undefined): string | null {
  if (!url) {
    return null;
  }
  if (__DEV__ && apiOrigin && LOCAL_HOST.test(url)) {
    return url.replace(LOCAL_HOST, apiOrigin);
  }
  return url;
}
