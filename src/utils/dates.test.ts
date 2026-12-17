import { describe, expect, it } from 'vitest';
import { shiftIsoDate, todayInZone, zonedDayToUtc } from './dates';
import { buildTimeTicks } from './timeTicks';

describe('zonedDayToUtc (America/Bogota, UTC-5)', () => {
  it('el inicio del día en Bogotá es las 05:00 UTC', () => {
    expect(zonedDayToUtc('2026-12-01', 'start', 'America/Bogota').toISOString()).toBe(
      '2026-12-01T05:00:00.000Z',
    );
  });

  it('el final del día en Bogotá es las 04:59:59.999 UTC del día siguiente', () => {
    expect(zonedDayToUtc('2026-12-01', 'end', 'America/Bogota').toISOString()).toBe(
      '2026-12-02T04:59:59.999Z',
    );
  });

  it('respeta el horario de verano en otras zonas', () => {
    expect(zonedDayToUtc('2026-07-01', 'start', 'Europe/Madrid').toISOString()).toBe(
      '2026-06-30T22:00:00.000Z',
    );
  });
});

describe('todayInZone y shiftIsoDate', () => {
  it('a las 02:00 UTC todavía es el día anterior en Bogotá', () => {
    expect(todayInZone('America/Bogota', new Date('2026-12-17T02:00:00Z'))).toBe('2026-12-16');
  });

  it('resta días cruzando meses', () => {
    expect(shiftIsoDate('2026-12-03', -7)).toBe('2026-11-26');
  });
});

describe('buildTimeTicks', () => {
  it('en 24 h pone marcas en horas exactas', () => {
    const start = Date.parse('2026-12-16T15:10:00Z');
    const ticks = buildTimeTicks(start, start + 24 * 3600_000);
    expect(ticks.length).toBeLessThanOrEqual(8);
    expect(ticks.every((t) => t % 3600_000 === 0)).toBe(true);
  });

  it('en 30 días pone marcas en medianoches de Bogotá sin repetir', () => {
    const end = Date.parse('2026-12-17T20:00:00Z');
    const ticks = buildTimeTicks(end - 30 * 24 * 3600_000, end);
    expect(new Set(ticks).size).toBe(ticks.length);
    expect(ticks.length).toBeLessThanOrEqual(9);
    expect(ticks.every((t) => new Date(t).getUTCHours() === 5)).toBe(true);
  });
});
