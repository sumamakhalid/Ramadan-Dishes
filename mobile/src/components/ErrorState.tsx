import React from 'react';
import { CloudAlert, WifiOff } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/api/errors';
import { EmptyState } from './EmptyState';

interface ErrorStateProps {
  error?: unknown;
  message?: string;
  onRetry?: () => void;
}

/** Full-area error with a translated message and a retry button. */
export function ErrorState({ error, message, onRetry }: ErrorStateProps) {
  const { t } = useTranslation();
  const isOffline = error instanceof ApiError && error.isNetworkError;
  const text = message ?? (error instanceof Error ? error.message : t('errors.generic'));

  return (
    <EmptyState
      icon={isOffline ? WifiOff : CloudAlert}
      title={t(isOffline ? 'errors.offlineTitle' : 'errors.title')}
      message={text}
      actionLabel={onRetry ? t('common.retry') : undefined}
      onAction={onRetry}
    />
  );
}
