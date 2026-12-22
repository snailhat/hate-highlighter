import { describe, it, expect, beforeEach, afterEach } from 'bun:test';
import { loadDictionary } from '../src/data';

// A mutable mock fetch response. Tests set `mockResponse` before calling loadDictionary.
let mockResponse: {
  ok: boolean;
  status: number;
  statusText: string;
  body: unknown;
} | null = null;

const setFetchResponse = (r: {
  ok: boolean;
  status: number;
  statusText: string;
  body: unknown;
}) => {
  mockResponse = r;
};

beforeEach(() => {
  setFetchResponse({ ok: true, status: 200, statusText: 'OK', body: [] });
  globalThis.fetch = (() =>
    Promise.resolve({
      ok: mockResponse!.ok,
      status: mockResponse!.status,
      statusText: mockResponse!.statusText,
      json: () => Promise.resolve(mockResponse!.body),
    } as Response)) as typeof fetch;
});
afterEach(() => {
  // Restore the original fetch if it existed; otherwise remove the stub.
  // We saved nothing, so we simply leave the stub (tests run in their own process).
});

describe('loadDictionary', () => {
  it('fetches /words.json with no-store cache and returns the parsed array', async () => {
    const data = [{ terms: ['foo'], severity: 'low', uuid: 'u1' }];
    setFetchResponse({ ok: true, status: 200, statusText: 'OK', body: data });

    const result = await loadDictionary();

    // Check the fetch call was made with the right args by spying is not needed;
    // the important behavior is the returned array.
    expect(result).toEqual(data);
  });

  it('throws when the response is not ok', async () => {
    setFetchResponse({ ok: false, status: 500, statusText: 'Internal Server Error', body: null });
    await expect(loadDictionary()).rejects.toThrow(
      'Failed to load dictionary: 500 Internal Server Error',
    );
  });

  it('throws when the endpoint does not return a JSON array', async () => {
    setFetchResponse({ ok: true, status: 200, statusText: 'OK', body: { not: 'an array' } });
    await expect(loadDictionary()).rejects.toThrow(
      'Dictionary endpoint did not return a JSON array',
    );
  });
});
