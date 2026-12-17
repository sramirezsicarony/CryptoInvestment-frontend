/**
 * Formatos de moneda, porcentaje y fecha con Intl (configuración regional es-CO).
 * Las fechas llegan en UTC y se muestran en la zona horaria de visualización.
 */

export const DISPLAY_TIMEZONE = import.meta.env.VITE_DISPLAY_TIMEZONE || 'America/Bogota';
const LOCALE = 'es-CO';

const usdFormatters = new Map<number, Intl.NumberFormat>();

function usd(maxDecimals: number, minDecimals = 2): Intl.NumberFormat {
  const key = maxDecimals * 10 + minDecimals;
  let formatter = usdFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(LOCALE, {
      style: 'currency',
      currency: 'USD',
      currencyDisplay: 'symbol',
      minimumFractionDigits: minDecimals,
      maximumFractionDigits: maxDecimals,
    });
    usdFormatters.set(key, formatter);
  }
  return formatter;
}

/**
 * Precio en USD. Las monedas de menos de 1 USD muestran más decimales
 * (p. ej. US$ 0,00001234) para no ver "US$ 0,00".
 */
export function formatPrice(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—';
  const abs = Math.abs(value);
  if (abs >= 1) return usd(2).format(value);
  if (abs >= 0.01) return usd(4).format(value);
  if (abs === 0) return usd(2).format(0);
  // Cuatro cifras significativas después de los ceros iniciales.
  const decimals = Math.min(12, Math.ceil(-Math.log10(abs)) + 3);
  return usd(decimals, 2).format(value);
}

const twoDecimals = new Intl.NumberFormat(LOCALE, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Escala corta en español (Intl de es-CO no la aplica de forma consistente):
 * B = billón (10¹²), mil M = mil millones (10⁹), M = millón, mil = miles.
 */
const SCALES = [
  { value: 1e12, suffix: 'B' },
  { value: 1e9, suffix: 'mil M' },
  { value: 1e6, suffix: 'M' },
  { value: 1e3, suffix: 'mil' },
] as const;

/** Montos grandes en notación compacta: US$ 1,23 mil M. */
export function formatCompactUsd(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—';
  const scale = SCALES.find((candidate) => Math.abs(value) >= candidate.value);
  if (!scale) return usd(2).format(value);
  return `US$ ${twoDecimals.format(value / scale.value)} ${scale.suffix}`;
}

const fullUsd = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

/** Monto exacto (para el tooltip de volumen y capitalización). */
export function formatFullUsd(value: number | null | undefined): string {
  if (value === null || value === undefined) return 'Sin dato';
  return fullUsd.format(value);
}

const percent = new Intl.NumberFormat(LOCALE, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: 'always',
});

export function formatPercent(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—';
  return `${percent.format(value)} %`;
}

export type Trend = 'up' | 'down' | 'flat';

export function trendOf(value: number | null | undefined): Trend {
  if (value === null || value === undefined || Math.abs(value) < 0.005) return 'flat';
  return value > 0 ? 'up' : 'down';
}

const timeFormat = new Intl.DateTimeFormat(LOCALE, {
  timeZone: DISPLAY_TIMEZONE,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

const dateTimeFormat = new Intl.DateTimeFormat(LOCALE, {
  timeZone: DISPLAY_TIMEZONE,
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

/** hh:mm:ss en la zona horaria de visualización. */
export function formatTime(value: string | number | Date | null | undefined): string {
  if (value === null || value === undefined) return '—';
  return timeFormat.format(new Date(value));
}

/** 17 dic 2026, 02:15 p. m. */
export function formatDateTime(value: string | number | Date | null | undefined): string {
  if (value === null || value === undefined) return '—';
  return dateTimeFormat.format(new Date(value));
}
