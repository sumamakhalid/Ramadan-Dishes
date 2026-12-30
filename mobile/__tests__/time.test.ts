import type { TFunction } from 'i18next';

import { minutesLabel } from '../src/utils/time';

const t = ((key: string, values: object) => `${key} ${JSON.stringify(values)}`) as unknown as TFunction;

test('shows long times in hours', () => {
  expect(minutesLabel(t, 45)).toBe('common.minutes {"count":45}');
  expect(minutesLabel(t, 120)).toBe('common.hours {"hours":2}');
  expect(minutesLabel(t, 450)).toBe('common.hoursMinutes {"hours":7,"minutes":30}');
});
