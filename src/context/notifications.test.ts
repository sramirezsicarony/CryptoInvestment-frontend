import { describe, expect, it } from 'vitest';
import { notificationsReducer, type Notification } from './notifications';

const toast = (id: number): Notification => ({ id, kind: 'info', message: `Aviso ${id}` });

describe('notificationsReducer', () => {
  it('agrega avisos y conserva solo los 4 más recientes', () => {
    let state: Notification[] = [];
    for (let id = 1; id <= 5; id++) {
      state = notificationsReducer(state, { type: 'push', notification: toast(id) });
    }
    expect(state.map((n) => n.id)).toEqual([2, 3, 4, 5]);
  });

  it('cierra un aviso por id', () => {
    const state = notificationsReducer([toast(1), toast(2)], { type: 'dismiss', id: 1 });
    expect(state).toEqual([toast(2)]);
  });
});
