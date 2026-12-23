import { describe, it, expect } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { setupDom } from './setup-dom';
import { TermDetailPage } from '../src/pages/TermDetailPage';
import type { DictionaryEntry } from '../src/types';

// Install happy-dom globals before rendering anything.
setupDom();

const entry: DictionaryEntry = {
  terms: ['Hebe', 'Heeb'],
  severity: 'high',
  uuid: 'f37e2cc9-aa65-4b82-97ba-810077ff5f3e',
  description: 'Ethnic slur derived from "Hebrews"',
  sources: ['https://www.dogwhistles.org/dogwhistle-library'],
  tags: ['antisemitic', 'jewish-slur'],
};

const hangingFetch = (() => new Promise<Response>(() => {})) as unknown as typeof fetch;

const setFetchResponse = (ok: boolean, status: number, body: unknown) => {
  globalThis.fetch = (async () =>
    Promise.resolve({
      ok,
      status,
      statusText: ok ? 'OK' : 'Error',
      json: () => Promise.resolve(body),
    } as Response)) as unknown as typeof fetch;
};

const renderPage = (uuid: string) =>
  render(
    <MemoryRouter initialEntries={[`/term/${uuid}`]}>
      <Routes>
        <Route path="/term/:uuid" element={<TermDetailPage />} />
      </Routes>
    </MemoryRouter>,
  );

describe('TermDetailPage', () => {
  it('shows a loading state while fetching', async () => {
    globalThis.fetch = hangingFetch;
    const { container } = renderPage(entry.uuid);
    expect(container.textContent).toContain('Loading…');
  });

  it('renders entry details once loaded', async () => {
    setFetchResponse(true, 200, [entry]);
    const { container } = renderPage(entry.uuid);
    await waitFor(() => expect(container.textContent).toContain('Hebe'));
    expect(container.textContent).toContain('High');
    expect(container.textContent).not.toContain(`UUID: ${entry.uuid}`);
    expect(container.textContent).toContain(entry.description);
    expect(container.textContent).toContain(entry.sources![0]);
  });

  it('renders aliases as a sub-heading for multi-term entries', async () => {
    setFetchResponse(true, 200, [entry]);
    const { container } = renderPage(entry.uuid);
    await waitFor(() => expect(container.textContent).toContain('Also known as: Heeb'));
  });

  it('renders tags under the heading', async () => {
    setFetchResponse(true, 200, [entry]);
    const { container } = renderPage(entry.uuid);
    await waitFor(() => expect(container.textContent).toContain('antisemitic'));
    expect(container.textContent).toContain('jewish-slur');
  });

  it('does not render an aliases sub-heading for single-term entries', async () => {
    setFetchResponse(true, 200, [{ ...entry, terms: ['Hebe'] }]);
    const { container } = renderPage(entry.uuid);
    await waitFor(() => expect(container.textContent).toContain('Hebe'));
    expect(container.textContent).not.toContain('Also known as');
  });

  it('shows a not-found error when the uuid matches nothing', async () => {
    setFetchResponse(true, 200, []);
    const { container } = renderPage('does-not-exist');
    await waitFor(() => expect(container.textContent).toContain('Term not found'));
  });

  it('surfaces fetch errors', async () => {
    globalThis.fetch = (async () => {
      throw new Error('network down');
    }) as unknown as typeof fetch;
    const { container } = renderPage(entry.uuid);
    await waitFor(() => expect(container.textContent).toContain('network down'));
  });
});
