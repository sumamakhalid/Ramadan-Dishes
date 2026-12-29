import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastAction {
  label: string;
  onPress: () => void;
}

export interface ToastMessage {
  id: number;
  type: ToastType;
  message: string;
  duration: number;
  action?: ToastAction;
}

interface ToastState {
  current: ToastMessage | null;
  show: (type: ToastType, message: string, duration?: number, action?: ToastAction) => void;
  hide: () => void;
}

let nextId = 1;

/** One toast at a time; a new one replaces the current one. Rendered by <ToastHost/>. */
export const useToastStore = create<ToastState>(set => ({
  current: null,
  show: (type, message, duration = 3500, action) => set({ current: { id: nextId++, type, message, duration, action } }),
  hide: () => set({ current: null }),
}));

/** Call from anywhere (screens, hooks, services). */
export const toast = {
  success: (message: string) => useToastStore.getState().show('success', message),
  error: (message: string) => useToastStore.getState().show('error', message, 4500),
  info: (message: string) => useToastStore.getState().show('info', message),
  /** Toast with a button, e.g. "Undo". Stays a little longer so there's time to tap it. */
  withAction: (message: string, action: ToastAction) => useToastStore.getState().show('info', message, 5000, action),
};
