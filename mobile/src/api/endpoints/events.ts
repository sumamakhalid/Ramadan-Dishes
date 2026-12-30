import { request } from '../client';

type AppEvent = 'app_open' | 'suggestion' | 'share' | 'search';

/** Adds one to a daily total on the server. Nothing about the person is sent, and a failure doesn't matter. */
export function trackEvent(name: AppEvent) {
  request({ method: 'POST', url: '/events', data: { name } }).catch(() => {});
}
