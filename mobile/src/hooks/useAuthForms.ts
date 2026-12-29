import { useMemo } from 'react';
import { FieldValues, Path, UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/api/errors';
import { toast } from '@/store/toastStore';
import { createAuthSchemas } from '@/utils/validation';

/** Auth zod schemas with their messages. */
export function useAuthSchemas() {
  const { t } = useTranslation();
  return useMemo(() => createAuthSchemas(t), [t]);
}

/**
 * Puts Laravel validation errors (ApiError.fieldErrors) under the matching
 * inputs; anything that doesn't map to a field is shown as a toast.
 */
export function applyApiErrors<T extends FieldValues>(error: unknown, form: UseFormReturn<T>, fields: Path<T>[]) {
  if (!(error instanceof ApiError)) {
    toast.error(error instanceof Error ? error.message : String(error));
    return;
  }

  let shown = false;
  for (const [field, message] of Object.entries(error.fieldErrors)) {
    if (fields.includes(field as Path<T>)) {
      form.setError(field as Path<T>, { type: 'server', message }, { shouldFocus: !shown });
      shown = true;
    }
  }

  if (!shown) {
    toast.error(error.message);
  }
}
