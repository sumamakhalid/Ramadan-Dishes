import { request } from '../client';
import type { AssistantAnswer, AssistantMessage, AssistantPreferences } from '@/types/api';

export const askAssistant = (message: string, history: AssistantMessage[], preferences: AssistantPreferences) =>
  request<AssistantAnswer>({ method: 'POST', url: '/assistant', data: { message, history, ...preferences } });
