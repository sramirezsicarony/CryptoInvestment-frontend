import type { WatchlistEntry } from '../../api/types';
import { Panel } from '../common/Panel';
import { CoinCard } from './CoinCard';
import { CoinRow } from './CoinRow';
import styles from './Watchlist.module.css';

interface WatchlistBoardProps {
  entries: WatchlistEntry[];
  isLoading: boolean;
  selectedCmcId: number | null;
  removingCmcId: number | null;
  onShowChart: (entry: WatchlistEntry) => void;
  onRemove: (entry: WatchlistEntry) => void;
}

/**
 * Tablero de las monedas seguidas (F3). En escritorio es una tabla; en tablet y celular
 * cada moneda es una tarjeta con los mismos datos, para no tener scroll horizontal (F6).
 */
export function WatchlistBoard({
  entries,
  isLoading,
  selectedCmcId,
  removingCmcId,
  onShowChart,
  onRemove,
}: WatchlistBoardProps) {
  const itemProps = (entry: WatchlistEntry) => ({
    entry,
    selected: entry.cmcId === selectedCmcId,
    removing: entry.cmcId === removingCmcId,
    onShowChart,
    onRemove,
  });

  return (
    <Panel
      id="watchlist"
      title={
        <>
          Lista de seguimiento <span className={styles.count}>({entries.length})</span>
        </>
      }
      actions={<span className={styles.source}>Precios en USD · datos de CoinMarketCap</span>}
      flush
    >
      {isLoading ? (
        <div className={styles.skeleton} aria-busy="true" aria-label="Cargando la lista">
          {[0, 1, 2].map((key) => (
            <div key={key} className={styles.skeletonRow} />
          ))}
        </div>
      ) : entries.length === 0 ? (
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>Aún no sigues ninguna criptomoneda</p>
          <p>Usa el buscador de arriba para agregar la primera, por ejemplo “bitcoin” o “ETH”.</p>
        </div>
      ) : (
        <>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <caption className="visually-hidden">
                Monedas seguidas con precio, variación, volumen y capitalización
              </caption>
              <thead>
                <tr>
                  <th scope="col">Moneda</th>
                  <th scope="col" className={styles.num}>
                    Precio
                  </th>
                  <th scope="col" className={styles.num}>
                    1 h
                  </th>
                  <th scope="col" className={styles.num}>
                    24 h
                  </th>
                  <th scope="col" className={styles.num}>
                    7 d
                  </th>
                  <th scope="col" className={styles.num}>
                    Volumen 24 h
                  </th>
                  <th scope="col" className={styles.num}>
                    Cap. de mercado
                  </th>
                  <th scope="col">
                    <span className="visually-hidden">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <CoinRow key={entry.cmcId} {...itemProps(entry)} />
                ))}
              </tbody>
            </table>
          </div>

          <div className={styles.cards}>
            {entries.map((entry) => (
              <CoinCard key={entry.cmcId} {...itemProps(entry)} />
            ))}
          </div>
        </>
      )}
    </Panel>
  );
}
