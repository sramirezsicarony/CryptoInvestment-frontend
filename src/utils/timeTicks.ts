import { zonedDayToUtc } from './dates';
import { DISPLAY_TIMEZONE } from './format';

const HOUR = 3600_000;
const DAY = 24 * HOUR;
const HOUR_STEPS = [1, 2, 3, 4, 6, 12];

/**
 * Marcas "redondas" para el eje de tiempo de la gráfica: horas exactas en rangos cortos y
 * medianoches (en la zona de visualización) en rangos largos, sin repetir etiquetas.
 */
export function buildTimeTicks(min: number, max: number, maxTicks = 8): number[] {
  const span = max - min;
  if (span <= 0) return [min];

  if (span <= 2 * DAY) {
    const step = (HOUR_STEPS.find((hours) => span / (hours * HOUR) <= maxTicks) ?? 24) * HOUR;
    const first = Math.ceil(min / step) * step;
    const ticks: number[] = [];
    for (let t = first; t <= max; t += step) ticks.push(t);
    return ticks;
  }

  const dayStep = Math.max(1, Math.ceil(span / DAY / maxTicks));
  const ticks: number[] = [];
  let day = new Intl.DateTimeFormat('en-CA', { timeZone: DISPLAY_TIMEZONE }).format(min);
  for (let guard = 0; guard < 400; guard++) {
    const midnight = zonedDayToUtc(day, 'start').getTime();
    if (midnight > max) break;
    if (midnight >= min) ticks.push(midnight);
    const [y, m, d] = day.split('-').map(Number) as [number, number, number];
    day = new Date(Date.UTC(y, m - 1, d + dayStep)).toISOString().slice(0, 10);
  }
  return ticks;
}
