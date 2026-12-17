import { DISPLAY_TIMEZONE } from './format';

/**
 * Conversión entre fechas del calendario de la zona de visualización (America/Bogota)
 * y instantes UTC, para que "desde 01/12 hasta 05/12" signifique esos días en Bogotá
 * aunque el navegador esté configurado en otra zona horaria.
 */

/** Diferencia (ms) entre la hora de la zona y UTC en un instante dado. */
function timezoneOffsetMs(instant: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(instant);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  const asUtc = Date.UTC(
    get('year'),
    get('month') - 1,
    get('day'),
    get('hour'),
    get('minute'),
    get('second'),
  );
  return asUtc - Math.floor(instant.getTime() / 1000) * 1000;
}

/**
 * "2026-12-01" (fecha del calendario en la zona) → instante UTC del inicio
 * (00:00:00.000) o del final (23:59:59.999) de ese día.
 */
export function zonedDayToUtc(
  isoDate: string,
  edge: 'start' | 'end',
  timeZone = DISPLAY_TIMEZONE,
): Date {
  const [year, month, day] = isoDate.split('-').map(Number) as [number, number, number];
  const wallClock =
    edge === 'start'
      ? Date.UTC(year, month - 1, day, 0, 0, 0, 0)
      : Date.UTC(year, month - 1, day, 23, 59, 59, 999);
  // Primera aproximación y corrección (cubre cambios de horario en otras zonas).
  const guess = wallClock - timezoneOffsetMs(new Date(wallClock), timeZone);
  return new Date(wallClock - timezoneOffsetMs(new Date(guess), timeZone));
}

/** Fecha de hoy (YYYY-MM-DD) en la zona de visualización, para el máximo de los inputs. */
export function todayInZone(timeZone = DISPLAY_TIMEZONE, now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/** Resta días a una fecha YYYY-MM-DD. */
export function shiftIsoDate(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split('-').map(Number) as [number, number, number];
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}
