import axios from 'axios';
import i18n from '@/i18n';

/**
 * Every failed request is normalised into an ApiError so screens only deal
 * with a translated `message` and per-field `fieldErrors` for forms.
 */
export class ApiError extends Error {
  readonly status: number | null;
  /** First validation message per field, e.g. { email: 'The email has already been taken.' } */
  readonly fieldErrors: Record<string, string>;
  readonly isNetworkError: boolean;

  constructor(
    message: string,
    options: { status?: number | null; fieldErrors?: Record<string, string>; isNetworkError?: boolean } = {},
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = options.status ?? null;
    this.fieldErrors = options.fieldErrors ?? {};
    this.isNetworkError = options.isNetworkError ?? false;
  }

  get isUnauthorized() {
    return this.status === 401;
  }

  get isNotFound() {
    return this.status === 404;
  }
}

interface ErrorBody {
  message?: string;
  data?: { errors?: Record<string, string[]> } | null;
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return new ApiError(i18n.t('errors.timeout'), { isNetworkError: true });
    }

    if (!error.response) {
      return new ApiError(i18n.t('errors.network'), { isNetworkError: true });
    }

    const { status, data } = error.response as { status: number; data?: ErrorBody };
    const fieldErrors = Object.fromEntries(
      Object.entries(data?.data?.errors ?? {}).map(([field, messages]) => [field, messages[0]]),
    );

    // Prefer the backend's message; fall back to ours.
    const fallback =
      status === 404
        ? 'errors.notFound'
        : status === 429
        ? 'errors.tooManyRequests'
        : status >= 500
        ? 'errors.server'
        : 'errors.generic';
    const message = (status < 500 && data?.message) || i18n.t(fallback);

    return new ApiError(message, { status, fieldErrors });
  }

  return new ApiError(i18n.t('errors.generic'));
}
