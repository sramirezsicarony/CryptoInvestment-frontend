import { useState, type FormEvent } from 'react';
import type { QuickRange } from '../../api/types';
import { shiftIsoDate, todayInZone } from '../../utils/dates';
import styles from './History.module.css';

export type RangeSelection =
  { kind: 'quick'; range: QuickRange } | { kind: 'custom'; fromDate: string; toDate: string };

const QUICK_RANGES: { value: QuickRange; label: string }[] = [
  { value: '24h', label: '24 h' },
  { value: '7d', label: '7 d' },
  { value: '30d', label: '30 d' },
];

interface RangeSelectorProps {
  value: RangeSelection;
  onChange: (selection: RangeSelection) => void;
}

/**
 * Rangos rápidos (24 h, 7 d, 30 d) y rango personalizado desde/hasta (F5).
 * Valida en el navegador antes de consultar: fechas completas y "desde" ≤ "hasta".
 */
export function RangeSelector({ value, onChange }: RangeSelectorProps) {
  const today = todayInZone();
  const [fromDate, setFromDate] = useState(
    value.kind === 'custom' ? value.fromDate : shiftIsoDate(today, -7),
  );
  const [toDate, setToDate] = useState(value.kind === 'custom' ? value.toDate : today);
  const [error, setError] = useState<string | null>(null);

  const applyCustom = (event: FormEvent) => {
    event.preventDefault();
    if (!fromDate || !toDate) {
      setError('Elige las dos fechas.');
      return;
    }
    if (fromDate > toDate) {
      setError('La fecha "desde" debe ser anterior o igual a "hasta".');
      return;
    }
    setError(null);
    onChange({ kind: 'custom', fromDate, toDate });
  };

  return (
    <form className={styles.rangeForm} onSubmit={applyCustom} noValidate>
      <fieldset className={styles.quick}>
        <legend className={styles.label}>Rango rápido</legend>
        <div className={styles.segmented} role="group">
          {QUICK_RANGES.map((option) => {
            const active = value.kind === 'quick' && value.range === option.value;
            return (
              <button
                key={option.value}
                type="button"
                className={active ? styles.segmentActive : styles.segment}
                aria-pressed={active}
                onClick={() => {
                  setError(null);
                  onChange({ kind: 'quick', range: option.value });
                }}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <label className={styles.dateField}>
        <span className={styles.label}>Desde</span>
        <input
          className="field"
          type="date"
          value={fromDate}
          max={today}
          onChange={(event) => setFromDate(event.target.value)}
          aria-invalid={error !== null}
        />
      </label>
      <label className={styles.dateField}>
        <span className={styles.label}>Hasta</span>
        <input
          className="field"
          type="date"
          value={toDate}
          max={today}
          onChange={(event) => setToDate(event.target.value)}
          aria-invalid={error !== null}
        />
      </label>
      <button type="submit" className={`btn btn--primary ${styles.apply}`}>
        Aplicar
      </button>
      {error && (
        <p className={styles.formError} role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
