import type { SystemStatus } from '../../api/types';
import { DISPLAY_TIMEZONE } from '../../utils/format';
import styles from './AppFooter.module.css';

const numberFormat = new Intl.NumberFormat('es-CO');

/** Pie con la fuente de los datos, la zona horaria y el consumo de créditos del plan. */
export function AppFooter({ status }: { status: SystemStatus | undefined }) {
  const interval = status?.settings.snapshotIntervalMinutes ?? 5;
  const credits = status?.credits;

  return (
    <footer className={styles.footer}>
      <p>
        Datos de{' '}
        <a href="https://coinmarketcap.com/" target="_blank" rel="noreferrer">
          CoinMarketCap
        </a>
        . El historial se guarda cada {interval} min. Horas en {DISPLAY_TIMEZONE}.
        {credits && (
          <>
            {' '}
            Créditos de la API usados este mes: {numberFormat.format(credits.usedThisMonth)} de{' '}
            {numberFormat.format(credits.monthlyLimit)}.
          </>
        )}
      </p>
    </footer>
  );
}
