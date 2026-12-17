import { useContext } from 'react';
import { NotificationsContext, type NotificationsValue } from '../context/notifications';

export function useNotifications(): NotificationsValue {
  const context = useContext(NotificationsContext);
  if (!context) throw new Error('useNotifications debe usarse dentro de <NotificationsProvider>');
  return context;
}
