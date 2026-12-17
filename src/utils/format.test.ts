import { describe, expect, it } from 'vitest';
import { formatCompactUsd, formatPercent, formatPrice, trendOf } from './format';

// Intl usa espacios especiales (NBSP); se normalizan para comparar.
const plain = (text: string) => text.replace(/\s/g, ' ');

describe('formatPrice', () => {
  it('usa 2 decimales para precios de 1 USD o más', () => {
    expect(plain(formatPrice(45809.9412))).toBe('US$ 45.809,94');
  });

  it('muestra más decimales para monedas de fracciones de centavo', () => {
    expect(plain(formatPrice(0.00001234))).toBe('US$ 0,00001234');
  });

  it('muestra un guion si no hay dato', () => {
    expect(formatPrice(null)).toBe('—');
  });
});

describe('formatCompactUsd', () => {
  it.each([
    [27_730_000_000, 'US$ 27,73 mil M'],
    [828_530_000, 'US$ 828,53 M'],
    [1_200_000_000_000, 'US$ 1,20 B'],
    [15_500, 'US$ 15,50 mil'],
  ])('%d → %s', (value, expected) => {
    expect(plain(formatCompactUsd(value))).toBe(expected);
  });
});

describe('formatPercent y trendOf', () => {
  it('incluye el signo', () => {
    expect(plain(formatPercent(4.6412))).toBe('+4,64 %');
    expect(plain(formatPercent(-0.8))).toBe('-0,80 %');
  });

  it('clasifica la tendencia', () => {
    expect(trendOf(1.2)).toBe('up');
    expect(trendOf(-0.3)).toBe('down');
    expect(trendOf(0.001)).toBe('flat');
    expect(trendOf(null)).toBe('flat');
  });
});
