import type { WatchlistEntry } from '../../api/types';
import { formatCompactUsd, formatFullUsd } from '../../utils/format';
import { ChangeValue } from '../common/ChangeValue';
import { CoinIdentity } from './CoinIdentity';
import { PriceValue } from './PriceValue';
import styles from './Watchlist.module.css';

export interface CoinItemProps {
  entry: WatchlistEntry;
  selected: boolean;
  removing: boolean;
  onShowChart: (entry: WatchlistEntry) => void;
  onRemove: (entry: WatchlistEntry) => void;
}

/** Fila de la tabla de seguimiento (tablet y escritorio). */
export function CoinRow({ entry, selected, removing, onShowChart, onRemove }: CoinItemProps) {
  const { quote } = entry;
  return (
    <tr className={selected ? styles.selectedRow : undefined}>
      <th scope="row">
        <CoinIdentity coin={entry} />
      </th>
      <td className={styles.num}>
        <PriceValue price={quote?.price} />
      </td>
      <td className={styles.num}>
        <ChangeValue value={quote?.percentChange1h} />
      </td>
      <td className={styles.num}>
        <ChangeValue value={quote?.percentChange24h} />
      </td>
      <td className={styles.num}>
        <ChangeValue value={quote?.percentChange7d} />
      </td>
      <td className={styles.num} title={formatFullUsd(quote?.volume24h)}>
        {formatCompactUsd(quote?.volume24h)}
      </td>
      <td className={styles.num} title={formatFullUsd(quote?.marketCap)}>
        {formatCompactUsd(quote?.marketCap)}
      </td>
      <td className={styles.actionsCell}>
        <button
          type="button"
          className="btn btn--sm"
          onClick={() => onShowChart(entry)}
          aria-pressed={selected}
          aria-label={`Ver la gráfica de ${entry.name}`}
        >
          Gráfica
        </button>
        <button
          type="button"
          className="btn btn--sm btn--danger"
          onClick={() => onRemove(entry)}
          disabled={removing}
          aria-label={`Quitar ${entry.name} de la lista`}
        >
          Quitar
        </button>
      </td>
    </tr>
  );
}
