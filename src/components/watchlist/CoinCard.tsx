import { formatCompactUsd, formatFullUsd } from '../../utils/format';
import { ChangeValue } from '../common/ChangeValue';
import { CoinIdentity } from './CoinIdentity';
import type { CoinItemProps } from './CoinRow';
import { PriceValue } from './PriceValue';
import styles from './Watchlist.module.css';

/** Tarjeta de una moneda (celular): los mismos datos que la fila, apilados. */
export function CoinCard({ entry, selected, removing, onShowChart, onRemove }: CoinItemProps) {
  const { quote } = entry;
  return (
    <article className={`${styles.card} ${selected ? styles.selectedCard : ''}`}>
      <div className={styles.cardTop}>
        <CoinIdentity coin={entry} />
        <div className={styles.cardPrice}>
          <PriceValue price={quote?.price} />
          <ChangeValue value={quote?.percentChange24h} />
        </div>
      </div>

      <dl className={styles.cardStats}>
        <div>
          <dt>1 h</dt>
          <dd>
            <ChangeValue value={quote?.percentChange1h} />
          </dd>
        </div>
        <div>
          <dt>7 d</dt>
          <dd>
            <ChangeValue value={quote?.percentChange7d} />
          </dd>
        </div>
        <div>
          <dt>Volumen 24 h</dt>
          <dd title={formatFullUsd(quote?.volume24h)}>{formatCompactUsd(quote?.volume24h)}</dd>
        </div>
        <div>
          <dt>Cap. de mercado</dt>
          <dd title={formatFullUsd(quote?.marketCap)}>{formatCompactUsd(quote?.marketCap)}</dd>
        </div>
      </dl>

      <div className={styles.cardActions}>
        <button
          type="button"
          className="btn btn--sm"
          onClick={() => onShowChart(entry)}
          aria-pressed={selected}
        >
          Ver gráfica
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
      </div>
    </article>
  );
}
