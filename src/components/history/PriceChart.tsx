import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from 'recharts';
import type { HistoryPoint } from '../../api/types';
import { DISPLAY_TIMEZONE, formatDateTime, formatPrice } from '../../utils/format';
import { buildTimeTicks } from '../../utils/timeTicks';
import styles from './History.module.css';

const COLORS = { up: '#0a8a4f', down: '#c8243a' };

const hourTick = new Intl.DateTimeFormat('es-CO', {
  timeZone: DISPLAY_TIMEZONE,
  hour: '2-digit',
  minute: '2-digit',
});
const dayTick = new Intl.DateTimeFormat('es-CO', {
  timeZone: DISPLAY_TIMEZONE,
  day: 'numeric',
  month: 'short',
});
const wholeUsd = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});
const centsUsd = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function ChartTooltip({ active, payload }: TooltipContentProps) {
  const point = payload?.[0]?.payload as HistoryPoint | undefined;
  if (!active || !point) return null;
  return (
    <div className={styles.tooltip}>
      <p className={styles.tooltipDate}>{formatDateTime(point.t)}</p>
      <p className={styles.tooltipPrice}>{formatPrice(point.price)}</p>
    </div>
  );
}

/**
 * Gráfica de área del precio en el tiempo (Recharts). El eje X es temporal real (no por
 * índice), así los huecos sin datos se ven como tales. Verde si el precio subió en el
 * rango, rojo si bajó.
 */
export function PriceChart({ points }: { points: HistoryPoint[] }) {
  const first = points[0];
  const last = points[points.length - 1];
  const trend = first && last && last.price < first.price ? 'down' : 'up';
  const color = COLORS[trend];
  const spanMs = first && last ? last.t - first.t : 0;
  const gradientId = `price-gradient-${trend}`;

  const yDomain = useMemo((): [number, number] => {
    const prices = points.map((point) => point.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const padding = (max - min) * 0.08 || max * 0.01;
    return [Math.max(0, min - padding), max + padding];
  }, [points]);

  const ticks = useMemo(
    () => (first && last ? buildTimeTicks(first.t, last.t) : []),
    [first, last],
  );

  const formatTick = (value: number) =>
    (spanMs <= 2 * 24 * 3600_000 ? hourTick : dayTick).format(new Date(value));

  const formatAxisPrice = (value: number) => {
    if (value >= 1000) return wholeUsd.format(value);
    if (value >= 1) return centsUsd.format(value);
    return formatPrice(value);
  };

  return (
    <div
      className={styles.chart}
      role="img"
      aria-label="Gráfica del precio en el rango seleccionado"
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 10, right: 12, bottom: 0, left: 4 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.22} />
              <stop offset="100%" stopColor={color} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#e3e6ef" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="t"
            type="number"
            scale="time"
            domain={['dataMin', 'dataMax']}
            ticks={ticks}
            tickFormatter={formatTick}
            minTickGap={24}
            tick={{ fill: '#5d6479', fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: '#cdd2df' }}
          />
          <YAxis
            domain={yDomain}
            tickFormatter={formatAxisPrice}
            width={84}
            tick={{ fill: '#5d6479', fontSize: 12 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={ChartTooltip} cursor={{ stroke: '#8a90a3', strokeDasharray: '4 4' }} />
          <Area
            type="monotone"
            dataKey="price"
            stroke={color}
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            isAnimationActive={false}
            dot={false}
            activeDot={{ r: 4 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
