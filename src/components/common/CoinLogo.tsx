import { useState } from 'react';
import styles from './CoinLogo.module.css';

interface CoinLogoProps {
  src: string;
  symbol: string;
  size?: number;
}

/** Logo de la moneda; si la imagen no carga, muestra las iniciales del símbolo. */
export function CoinLogo({ src, symbol, size = 32 }: CoinLogoProps) {
  const [failed, setFailed] = useState(false);
  const dimension = { width: size, height: size };

  if (failed) {
    return (
      <span className={styles.fallback} style={{ ...dimension, fontSize: size * 0.36 }} aria-hidden>
        {symbol.slice(0, 3)}
      </span>
    );
  }

  return (
    <img
      className={styles.logo}
      src={src}
      alt=""
      {...dimension}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
