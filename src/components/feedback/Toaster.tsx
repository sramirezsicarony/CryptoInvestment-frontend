import { useNotifications } from '../../hooks/useNotifications';
import styles from './Toaster.module.css';

/** Avisos emergentes de las acciones del usuario (agregar, quitar, errores). */
export function Toaster() {
  const { notifications, dismiss } = useNotifications();

  return (
    <div className={styles.region} aria-live="polite" aria-atomic="false">
      {notifications.map((notification) => (
        <div key={notification.id} className={`${styles.toast} ${styles[notification.kind]}`}>
          <p>{notification.message}</p>
          <button
            type="button"
            className={styles.close}
            onClick={() => dismiss(notification.id)}
            aria-label="Cerrar aviso"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
