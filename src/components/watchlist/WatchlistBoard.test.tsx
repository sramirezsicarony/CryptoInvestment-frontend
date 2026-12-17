import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { WatchlistEntry } from '../../api/types';
import { WatchlistBoard } from './WatchlistBoard';

const bitcoin: WatchlistEntry = {
  cmcId: 1,
  name: 'Bitcoin',
  symbol: 'BTC',
  slug: 'bitcoin',
  rank: 1,
  logoUrl: 'https://example.test/1.png',
  addedAt: '2026-12-17T00:00:00Z',
  position: 0,
  historyBackfilled: true,
  quote: {
    price: 45809.94,
    percentChange1h: -0.8,
    percentChange24h: 4.64,
    percentChange7d: -3.68,
    volume24h: 27_730_000_000,
    marketCap: 921_690_000_000,
    quotedAt: '2026-12-17T20:00:00Z',
  },
};

function renderBoard(entries: WatchlistEntry[], onRemove = vi.fn(), onShowChart = vi.fn()) {
  render(
    <WatchlistBoard
      entries={entries}
      isLoading={false}
      selectedCmcId={null}
      removingCmcId={null}
      onShowChart={onShowChart}
      onRemove={onRemove}
    />,
  );
  return { onRemove, onShowChart };
}

describe('WatchlistBoard', () => {
  it('muestra los datos de la moneda con alzas y bajas indicadas', () => {
    renderBoard([bitcoin]);
    const table = screen.getByRole('table');
    const row = within(table).getByRole('row', { name: /Bitcoin/ });

    expect(row).toHaveTextContent(/45\.809,94/);
    expect(row).toHaveTextContent('▲');
    expect(row).toHaveTextContent('▼');
    expect(row).toHaveTextContent(/27,73 mil M/);
  });

  it('permite quitar una moneda y ver su gráfica', async () => {
    const { onRemove, onShowChart } = renderBoard([bitcoin]);
    const table = screen.getByRole('table');

    await userEvent.click(
      within(table).getByRole('button', { name: 'Quitar Bitcoin de la lista' }),
    );
    await userEvent.click(within(table).getByRole('button', { name: 'Ver la gráfica de Bitcoin' }));

    expect(onRemove).toHaveBeenCalledWith(bitcoin);
    expect(onShowChart).toHaveBeenCalledWith(bitcoin);
  });

  it('explica qué hacer cuando la lista está vacía', () => {
    renderBoard([]);
    expect(screen.getByText('Aún no sigues ninguna criptomoneda')).toBeInTheDocument();
  });
});
