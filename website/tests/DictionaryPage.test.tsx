import { describe, it, expect } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { setupDom } from './setup-dom';
import { DictionaryPage } from '../src/pages/DictionaryPage';
import type { DictionaryRow } from '../src/types';

function TermDetailStub() {
  return <div>Term Detail Stub</div>;
}

// Install happy-dom globals before rendering anything.
setupDom();

const rows: DictionaryRow[] = [
  { term: 'Alpha', severity: 'low', uuid: 'u-alpha', tags: ['tag-a', 'tag-b'] },
  { term: 'Bravo', severity: 'high', uuid: 'u-bravo', tags: ['tag-b'] },
  { term: 'charlie', severity: 'mid', uuid: 'u-charlie', tags: ['tag-c'] },
];

const renderPage = (initialRows = rows) =>
  render(
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<DictionaryPage rows={initialRows} />} />
        <Route path="/term/:uuid" element={<TermDetailStub />} />
      </Routes>
    </MemoryRouter>,
  );

const clickTag = (container: HTMLElement, tag: string) => {
  const button = Array.from(
    container.querySelectorAll<HTMLButtonElement>('button'),
  ).find((b) => b.textContent === tag)!;
  fireEvent.click(button);
};

/** happy-dom + React 19 don't always route fireEvent.input through React's
 * onChange listener. Set the value directly and dispatch a bubbling input event
 * instead so the controlled component updates. */
const typeSearch = (container: HTMLElement, value: string) => {
  const input = container.querySelector('#search-input')! as HTMLInputElement;
  // Setting .value directly bypasses React's value tracker, so use the native
  // setter to make React's controlled input pick up the change.
  const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set;
  setValue.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true, cancelable: true }));
};

describe('DictionaryPage', () => {
  it('renders the page title and all rows', () => {
    const { container } = renderPage();
    expect(container.textContent).toContain('Dictionary');
    expect(container.textContent).toContain('Alpha');
    expect(container.textContent).toContain('Bravo');
    expect(container.textContent).toContain('charlie');
    expect(container.textContent).toContain('3 of 3 terms');
  });

  it('does not render View links', () => {
    const { container } = renderPage();
    const links = container.querySelectorAll('a[href]');
    const viewLinks = Array.from(links).filter((l) => l.textContent === 'View');
    // No View links remain after the refactor
    expect(viewLinks).toHaveLength(0);
  });

  it('filters rows by search term (case-insensitive)', () => {
    const { container } = renderPage();
    typeSearch(container, 'bravo');
    expect(container.textContent).toContain('Bravo');
    expect(container.textContent).not.toContain('Alpha');
    expect(container.textContent).not.toContain('charlie');
    expect(container.textContent).toContain('1 of 3 terms');
  });

  it('filters by uuid as well', () => {
    const { container } = renderPage();
    typeSearch(container, 'u-charlie');
    expect(container.textContent).toContain('charlie');
    expect(container.textContent).toContain('1 of 3 terms');
  });

  it('shows an empty state when nothing matches', () => {
    const { container } = renderPage();
    typeSearch(container, 'zzz-no-match');
    expect(container.textContent).toContain('No terms match your search.');
    expect(container.textContent).not.toContain('Alpha');
  });

  it('clicking a row navigates to the term detail page', async () => {
    const { container, findByText } = renderPage();
    const row = container.querySelector('tbody tr')!;
    fireEvent.click(row);
    // After clicking a row, navigation should happen to the term detail route
    expect(await findByText('Term Detail Stub')).toBeTruthy();
  });

  it('renders a filter button for each unique tag', () => {
    const { container } = renderPage();
    const buttons = Array.from(
      container.querySelectorAll<HTMLButtonElement>('button'),
    );
    for (const tag of ['tag-a', 'tag-b', 'tag-c']) {
      expect(
        buttons.some((b) => b.textContent === tag),
      ).toBe(true);
    }
  });

  it('filters rows by tag when a tag button is clicked', () => {
    const { container } = renderPage();
    clickTag(container, 'tag-a');
    expect(container.textContent).toContain('Alpha');
    expect(container.textContent).not.toContain('Bravo');
    expect(container.textContent).not.toContain('charlie');
    expect(container.textContent).toContain('1 of 3 terms');
  });

  it('selecting multiple tags matches rows with any selected tag (OR)', () => {
    const { container } = renderPage();
    clickTag(container, 'tag-a');
    clickTag(container, 'tag-c');
    expect(container.textContent).toContain('Alpha');
    expect(container.textContent).toContain('charlie');
    expect(container.textContent).not.toContain('Bravo');
    expect(container.textContent).toContain('2 of 3 terms');
  });

  it('shows an empty state when no rows match the selected tags', () => {
    const { container } = renderPage();
    clickTag(container, 'tag-c');
    typeSearch(container, 'bravo');
    expect(container.textContent).toContain('No terms match your search.');
    expect(container.textContent).not.toContain('Bravo');
  });

  it('clears tag filters and restores all rows', () => {
    const { container } = renderPage();
    clickTag(container, 'tag-a');
    expect(container.textContent).toContain('1 of 3 terms');
    const clearButton = Array.from(
      container.querySelectorAll<HTMLButtonElement>('button'),
    ).find((b) => b.textContent === 'Clear')!;
    fireEvent.click(clearButton);
    expect(container.textContent).toContain('Alpha');
    expect(container.textContent).toContain('Bravo');
    expect(container.textContent).toContain('charlie');
    expect(container.textContent).toContain('3 of 3 terms');
  });
});
