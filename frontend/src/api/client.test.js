import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { apiFetch, removeToken, setToken } from './client';

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('apiFetch', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('sends the stored bearer token and parses JSON responses', async () => {
    setToken('access-token');
    fetch.mockResolvedValue(jsonResponse({ id: 7 }));

    await expect(apiFetch('/users/me')).resolves.toEqual({ id: 7 });

    const [endpoint, options] = fetch.mock.calls[0];
    expect(endpoint).toBe('/api/v1/users/me');
    expect(options.headers.get('Authorization')).toBe('Bearer access-token');
    expect(options.headers.get('Content-Type')).toBe('application/json');
  });

  it('does not add JSON content type to multipart requests', async () => {
    const body = new FormData();
    body.append('file', new Blob(['content']), 'solution.txt');
    fetch.mockResolvedValue(jsonResponse({ uploaded: true }));

    await apiFetch('/content/upload', { method: 'POST', body });

    const [, options] = fetch.mock.calls[0];
    expect(options.method).toBe('POST');
    expect(options.body).toBe(body);
    expect(options.headers.has('Content-Type')).toBe(false);
  });

  it('removes an expired token and exposes the server error on 401', async () => {
    setToken('expired-token');
    fetch.mockResolvedValue(jsonResponse({ detail: 'Session expired' }, 401));

    await expect(apiFetch('/users/me')).rejects.toThrow('Session expired');
    expect(localStorage.getItem('token')).toBeNull();
  });

  it('joins validation errors and handles empty error responses', async () => {
    fetch.mockResolvedValueOnce(
      jsonResponse({ detail: [{ msg: 'Email is required' }, { msg: 'Password is required' }] }, 422),
    );
    await expect(apiFetch('/auth/login', { method: 'POST' })).rejects.toThrow(
      'Email is required; Password is required',
    );

    fetch.mockResolvedValueOnce(new Response(null, { status: 503 }));
    await expect(apiFetch('/health')).rejects.toThrow('Ошибка сервера: 503');
  });
});

describe('token helpers', () => {
  it('sets, reads, and removes the access token', async () => {
    const { getToken } = await import('./client');

    setToken('token');
    expect(getToken()).toBe('token');
    removeToken();
    expect(getToken()).toBeNull();
  });
});
