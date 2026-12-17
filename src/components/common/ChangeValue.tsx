import { formatPercent, trendOf } from '../../utils/format';
import styles from './ChangeValue.module.css';

const ARROWS = { up: '▲', down: '▼', flat: '•' } as const;
const LABELS = { up: 'sube', down: 'baja', flat: 'sin cambio' } as const;

/**
 * Variación porcentual con color Y flecha (▲ / ▼): la información no depende solo del
 * color, lo que la hace legible también para personas con daltonismo.
 */
export function ChangeValue({ value }: { value: number | null | undefined }) {
  const trend = trendOf(value);
  if (value === null || value === undefined) {
    return <span className={styles.empty}>—</span>;
  }
  return (
    <span className={`${styles.change} ${styles[trend]}`}>
      <span aria-hidden className={styles.arrow}>
        {ARROWS[trend]}
      </span>
      <span className="visually-hidden">{LABELS[trend]} </span>
      {formatPercent(value)}
    </span>
  );
}
