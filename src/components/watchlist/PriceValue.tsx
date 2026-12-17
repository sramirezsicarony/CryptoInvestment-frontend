import { useChangeFlash } from '../../hooks/useChangeFlash';
import { formatPrice } from '../../utils/format';
import styles from './Watchlist.module.css';

/** Precio que se resalta en verde o rojo un instante cuando cambia (RF-06). */
export function PriceValue({ price }: { price: number | null | undefined }) {
  const flash = useChangeFlash(price);
  const className = [
    styles.price,
    flash === 'up' && styles.flashUp,
    flash === 'down' && styles.flashDown,
  ]
    .filter(Boolean)
    .join(' ');
  return <span className={className}>{formatPrice(price)}</span>;
}
