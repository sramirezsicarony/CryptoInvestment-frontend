import { createContext } from 'react';

export type NotificationKind = 'success' | 'info' | 'warning' | 'error';

export interface Notification {
  id: number;
  kind: NotificationKind;
  message: string;
}

export type NotificationAction =
  { type: 'push'; notification: Notification } | { type: 'dismiss'; id: number };

/** Máximo de avisos visibles a la vez. */
const MAX_VISIBLE = 4;

/**
 * Reducer de los avisos emergentes (toasts). Con useReducer las transiciones de estado
 * quedan explícitas y fáciles de probar: agregar (descartando los más viejos) y cerrar.
 */
export function notificationsReducer(
  state: Notification[],
  action: NotificationAction,
): Notification[] {
  switch (action.type) {
    case 'push':
      return [...state, action.notification].slice(-MAX_VISIBLE);
    case 'dismiss':
      return state.filter((notification) => notification.id !== action.id);
  }
}

export interface NotificationsValue {
  notifications: Notification[];
  notify: (kind: NotificationKind, message: string) => void;
  dismiss: (id: number) => void;
}

export const NotificationsContext = createContext<NotificationsValue | null>(null);
