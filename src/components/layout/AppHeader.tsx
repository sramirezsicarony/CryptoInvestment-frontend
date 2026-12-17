import { REFRESH_OPTIONS } from '../../context/preferences';
import { usePreferences } from '../../hooks/usePreferences';
import { formatTime } from '../../utils/format';
import styles from './AppHeader.module.css';

export type ConnectionState = 'live' | 'polling' | 'stale' | 'offline';

const CONNECTION_LABELS: Record<ConnectionState, { text: string; title: string }> = {
  live: {
    text: 'En vivo',
    title: 'Conectado: los cambios llegan al instante (SSE) y por actualización periódica',
  },
  polling: {
    text: 'En línea',
    title: 'Conectado: los datos se actualizan según el intervalo elegido',
  },
  stale: { text: 'Datos desactualizados', title: 'El proveedor no ha entregado datos recientes' },
  offline: { text: 'Sin conexión', title: 'No se puede conectar con el servidor; se reintentará' },
};

interface AppHeaderProps {
  connection: ConnectionState;
  /** Momento de la última actualización exitosa de la pantalla. */
  lastRefreshAt: number | null;
  isRefreshing: boolean;
  onRefresh: () => void;
}

/** Encabezado: marca, estado de conexión, hora de la última actualización y controles (F4). */
export function AppHeader({ connection, lastRefreshAt, isRefreshing, onRefresh }: AppHeaderProps) {
  const { refreshMs, setRefreshMs } = usePreferences();
  const label = CONNECTION_LABELS[connection];

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <span className={styles.mark} aria-hidden>
            <svg viewBox="0 0 24 24" width="22" height="22">
              <path
                d="M4 17l5-5.5 3.5 3.5L20 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <div>
            <h1 className={styles.title}>CryptoInvestment</h1>
            <p className={styles.tagline}>Seguimiento de criptomonedas en tiempo real</p>
          </div>
        </div>

        <div className={styles.controls}>
          <span
            className={`${styles.pill} ${styles[connection]}`}
            title={label.title}
            role="status"
          >
            <span className={styles.dot} aria-hidden />
            {label.text}
          </span>

          <p className={styles.updated} aria-live="polite">
            Última actualización: <strong>{lastRefreshAt ? formatTime(lastRefreshAt) : '—'}</strong>
          </p>

          <label className={styles.interval}>
            <span>Actualizar cada</span>
            <select
              className="field"
              value={refreshMs}
              onChange={(event) => setRefreshMs(Number(event.target.value))}
            >
              {REFRESH_OPTIONS.map((option) => (
                <option key={option.ms} value={option.ms}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <button type="button" className="btn" onClick={onRefresh} disabled={isRefreshing}>
            <svg
              className={isRefreshing ? styles.spinning : undefined}
              viewBox="0 0 24 24"
              width="16"
              height="16"
              aria-hidden
            >
              <path
                d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Actualizar
          </button>
        </div>
      </div>
    </header>
  );
}
