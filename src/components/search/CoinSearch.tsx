import { useId, useRef, useState, type KeyboardEvent } from 'react';
import type { SearchResult } from '../../api/types';
import { useCoinSearch } from '../../hooks/useCoinSearch';
import { errorMessage } from '../../utils/errors';
import { CoinLogo } from '../common/CoinLogo';
import styles from './CoinSearch.module.css';

interface CoinSearchProps {
  onAdd: (coin: SearchResult) => void;
  /** cmcId de la moneda que se está agregando (para deshabilitar su botón). */
  addingCmcId: number | null;
}

/**
 * Buscador de monedas por nombre o símbolo (F1) con navegación por teclado:
 * ↑/↓ recorren los resultados, Enter agrega la moneda resaltada y Esc cierra la lista.
 */
export function CoinSearch({ onAdd, addingCmcId }: CoinSearchProps) {
  const [term, setTerm] = useState('');
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  const {
    data: results = [],
    isFetching,
    isError,
    error,
    isDebouncing,
    term: searched,
  } = useCoinSearch(term);
  const showList = open && term.trim().length > 0;
  const waiting = isDebouncing || (isFetching && results.length === 0);

  const add = (coin: SearchResult | undefined) => {
    if (!coin || coin.inWatchlist || addingCmcId === coin.cmcId) return;
    onAdd(coin);
    setTerm('');
    setOpen(false);
    inputRef.current?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
      setHighlighted((index) => Math.min(index + 1, results.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlighted((index) => Math.max(index - 1, 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      add(results[highlighted]);
    } else if (event.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div className={styles.search}>
      <label className="visually-hidden" htmlFor={`${listId}-input`}>
        Buscar criptomoneda por nombre o símbolo
      </label>
      <div className={styles.inputWrap}>
        <svg className={styles.icon} viewBox="0 0 24 24" width="18" height="18" aria-hidden>
          <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <input
          ref={inputRef}
          id={`${listId}-input`}
          className={`field ${styles.input}`}
          type="search"
          placeholder="Buscar criptomoneda… (ej. bitcoin o BTC)"
          autoComplete="off"
          spellCheck={false}
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-activedescendant={
            showList && results[highlighted] ? `${listId}-${highlighted}` : undefined
          }
          value={term}
          maxLength={50}
          onChange={(event) => {
            setTerm(event.target.value);
            setHighlighted(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 150)}
          onKeyDown={onKeyDown}
        />
        {isFetching && <span className={styles.spinner} aria-label="Buscando" />}
      </div>

      {showList && (
        <ul
          className={styles.results}
          id={listId}
          role="listbox"
          aria-label="Resultados de la búsqueda"
        >
          {isError && <li className={styles.message}>{errorMessage(error)}</li>}
          {!isError && waiting && <li className={styles.message}>Buscando…</li>}
          {!isError && !waiting && results.length === 0 && (
            <li className={styles.message}>Sin resultados para “{searched}”.</li>
          )}
          {!isError &&
            results.map((coin, index) => (
              <li
                key={coin.cmcId}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === highlighted}
                className={`${styles.option} ${index === highlighted ? styles.active : ''}`}
                onMouseEnter={() => setHighlighted(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => add(coin)}
              >
                <CoinLogo src={coin.logoUrl} symbol={coin.symbol} size={28} />
                <span className={styles.name}>
                  {coin.name} <span className={styles.symbol}>{coin.symbol}</span>
                </span>
                {coin.rank && <span className={styles.rank}>#{coin.rank}</span>}
                {coin.inWatchlist ? (
                  <span className={styles.added}>En la lista</span>
                ) : (
                  <span className={`btn btn--sm btn--primary ${styles.addBtn}`} aria-hidden>
                    {addingCmcId === coin.cmcId ? 'Agregando…' : 'Agregar'}
                  </span>
                )}
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}
