import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from './client';

const values = new Map<string, string>();
const localStorageMock = {
  clear: () => values.clear(),
  getItem: (key: string) => values.get(key) ?? null,
  removeItem: (key: string) => values.delete(key),
  setItem: (key: string, value: string) => values.set(key, value),
};
const eventTarget = new EventTarget();
vi.stubGlobal('localStorage', localStorageMock);
vi.stubGlobal('window', eventTarget);

describe('api client authentication handling', () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('clears the stored session and emits an event when the API returns 401', async () => {
    localStorage.setItem('inovaclean_token', 'expired-token');
    localStorage.setItem('inovaclean_user', '{"id":1}');
    const listener = vi.fn();
    window.addEventListener('inovaclean:session-expired', listener);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ detail: 'Token invalid sau expirat' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    })));

    await expect(api('/dashboard/manager')).rejects.toThrow('Token invalid sau expirat');

    expect(localStorage.getItem('inovaclean_token')).toBeNull();
    expect(localStorage.getItem('inovaclean_user')).toBeNull();
    expect(listener).toHaveBeenCalledOnce();
    window.removeEventListener('inovaclean:session-expired', listener);
  });
});
