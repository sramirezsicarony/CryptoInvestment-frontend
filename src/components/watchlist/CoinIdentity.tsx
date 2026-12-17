import type { Coin } from '../../api/types';
import { CoinLogo } from '../common/CoinLogo';
import styles from './Watchlist.module.css';

/** Logo, nombre, símbolo y ranking de una moneda. */
export function CoinIdentity({ coin }: { coin: Coin }) {
  return (
    <div className={styles.identity}>
      <CoinLogo src={coin.logoUrl} symbol={coin.symbol} size={34} />
      <div className={styles.identityText}>
        <span className={styles.coinName}>{coin.name}</span>
        <span className={styles.coinMeta}>
          {coin.symbol}
          {coin.rank ? ` · #${coin.rank}` : ''}
        </span>
      </div>
    </div>
  );
}
