import { useCallback, useMemo, useReducer, type ReactNode } from 'react';
import { NotificationsContext, notificationsReducer, type NotificationKind } from './notifications';

let nextId = 1;

const AUTO_DISMISS_MS: Record<NotificationKind, number> = {
  success: 3500,
  info: 4500,
  warning: 7000,
  error: 7000,
};

/** Proveedor de los avisos emergentes; cada aviso se cierra solo tras unos segundos. */
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [notifications, dispatch] = useReducer(notificationsReducer, []);

  const dismiss = useCallback((id: number) => dispatch({ type: 'dismiss', id }), []);

  const notify = useCallback((kind: NotificationKind, message: string) => {
    const id = nextId++;
    dispatch({ type: 'push', notification: { id, kind, message } });
    window.setTimeout(() => dispatch({ type: 'dismiss', id }), AUTO_DISMISS_MS[kind]);
  }, []);

  const value = useMemo(
    () => ({ notifications, notify, dismiss }),
    [notifications, notify, dismiss],
  );
  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}
