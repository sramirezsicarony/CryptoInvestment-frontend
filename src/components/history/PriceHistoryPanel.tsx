import { useMemo, useState } from 'react';
import type { HistoryRange, WatchlistEntry } from '../../api/types';
import { useHistory } from '../../hooks/useHistory';
import { zonedDayToUtc } from '../../utils/dates';
import { errorMessage } from '../../utils/errors';
import { DISPLAY_TIMEZONE, formatDateTime, formatPercent } from '../../utils/format';
import { ChangeValue } from '../common/ChangeValue';
import { Panel } from '../common/Panel';
import { Alert } from '../feedback/Alert';
import styles from './History.module.css';
import { PriceChart } from './PriceChart';
import { RangeSelector, type RangeSelection } from './RangeSelector';

interface PriceHistoryPanelProps {
  entries: WatchlistEntry[];
  selectedCmcId: number | null;
  onSelect: (cmcId: number) => void;
}

/** Selección de rango → parámetros de la API (fechas del calendario de Bogotá en UTC). */
function toApiRange(selection: RangeSelection): HistoryRange {
  if (selection.kind === 'quick') return { range: selection.range };
  return {
    from: zonedDayToUtc(selection.fromDate, 'start').toISOString(),
    to: zonedDayToUtc(selection.toDate, 'end').toISOString(),
  };
}

/**
 * Historial de precios por moneda (F5), construido con los datos que guarda el sistema.
 */
export function PriceHistoryPanel({ entries, selectedCmcId, onSelect }: PriceHistoryPanelProps) {
  const [selection, setSelection] = useState<RangeSelection>({ kind: 'quick', range: '7d' });
  const apiRange = useMemo(() => toApiRange(selection), [selection]);
  const { data, isLoading, isFetching, isError, error, isPlaceholderData } = useHistory(
    selectedCmcId,
    apiRange,
  );

  const selected = entries.find((entry) => entry.cmcId === selectedCmcId);
  const points = data?.data ?? [];
  const first = points[0];
  const last = points[points.length - 1];
  const variation =
    first && last && first.price > 0 ? ((last.price - first.price) / first.price) * 100 : null;
  const loadingBackfill = selected && !selected.historyBackfilled && points.length < 2;

  return (
    <Panel
      id="history"
      title="Historial de precios"
      subtitle={
        selected
          ? `${selected.name} (${selected.symbol}) · datos almacenados por el sistema`
          : 'Agrega una moneda a la lista para ver su historial'
      }
      actions={
        entries.length > 0 && (
          <>
            <label className={styles.coinField}>
              <span className={styles.label}>Moneda</span>
              <select
                className="field"
                value={selectedCmcId ?? ''}
                onChange={(event) => onSelect(Number(event.target.value))}
              >
                {entries.map((entry) => (
                  <option key={entry.cmcId} value={entry.cmcId}>
                    {entry.name} ({entry.symbol})
                  </option>
                ))}
              </select>
            </label>
            <RangeSelector value={selection} onChange={setSelection} />
          </>
        )
      }
    >
      {entries.length === 0 || selectedCmcId === null ? (
        <p className={styles.placeholder}>Sin monedas en seguimiento.</p>
      ) : isError ? (
        <Alert tone="error" title="No se pudo cargar el historial">
          {errorMessage(error)}
        </Alert>
      ) : isLoading ? (
        <div className={styles.chartPlaceholder} aria-busy="true">
          Cargando historial…
        </div>
      ) : points.length === 0 ? (
        <div className={styles.chartPlaceholder}>
          <Alert tone="info" title="No hay datos para el rango seleccionado">
            {loadingBackfill
              ? 'Se está precargando el historial de esta moneda; aparecerá en unos segundos.'
              : 'El sistema aún no tiene precios guardados en esas fechas. Prueba con otro rango.'}
          </Alert>
        </div>
      ) : (
        <div className={isFetching && isPlaceholderData ? styles.refreshing : undefined}>
          <PriceChart points={points} />
          <p className={styles.summary}>
            {data!.meta.totalPoints.toLocaleString('es-CO')} puntos guardados
            {data!.meta.sampled ? ` (se muestran ${data!.meta.points})` : ''} ·{' '}
            {formatDateTime(data!.meta.from)} – {formatDateTime(data!.meta.to)} · variación en el
            rango:{' '}
            <span title={variation !== null ? formatPercent(variation) : undefined}>
              <ChangeValue value={variation} />
            </span>{' '}
            · hora de {DISPLAY_TIMEZONE}
          </p>
        </div>
      )}
    </Panel>
  );
}
