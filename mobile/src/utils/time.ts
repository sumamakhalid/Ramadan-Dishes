import type { TFunction } from 'i18next';

/** "45 min", or "7 h 30 min" for dishes that soak, marinate or cook for hours. */
export function minutesLabel(t: TFunction, total: number): string {
  if (total < 120) return t('common.minutes', { count: total });
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return minutes ? t('common.hoursMinutes', { hours, minutes }) : t('common.hours', { hours });
}
