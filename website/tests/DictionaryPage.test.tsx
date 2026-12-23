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

const tagFilterTrigger = (container: HTMLElement) =>
  Array.from(
    container.querySelectorAll<HTMLButtonElement>('button'),
  ).find((b) => b.textContent?.startsWith('Filter by tag'))!;

const openTagFilter = (container: HTMLElement) => {
  fireEvent.click(tagFilterTrigger(container));
};

const clickTagCheckbox = (container: HTMLElement, tag: string) => {
  const input = Array.from(
    container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'),
  ).find(
    (input) => input.closest('label')?.textContent?.trim() === tag,
  );
  expect(input).toBeDefined();
  fireEvent.click(input!);
};

const clearTagFilters = (container: HTMLElement) => {
  const clearButton = Array.from(
    container.querySelectorAll<HTMLButtonElement>('button'),
  ).find((b) => b.textContent === 'Clear')!;
  fireEvent.click(clearButton);
};

/** happy-dom + React 19 don't always route fireEvent.input through React's
 * onChange listener. Set the value directly and dispatch a bubbling input event
 * instead so the controlled component updates. */
const typeSearch = (container: HTMLElement, value: string) => {
  const input = container.querySelector('#search-input')! as HTMLInputElement;
  // happy-dom + React 19 don't always route fireEvent.change through React's
  // onChange listener for controlled MUI inputs. Set the value directly via the
  // native setter and dispatch an input event so the controlled component updates.
  const setValue = Object.getOwnPropertyDescriptor(input.constructor.prototype, 'value')!.set;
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

  it('renders a tag filter trigger', () => {
    const { container } = renderPage();
    expect(tagFilterTrigger(container).textContent).toBe('Filter by tag');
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

  it('renders one checkbox per unique tag in the dropdown', () => {
    const { container } = renderPage();
    openTagFilter(container);
    for (const tag of ['tag-a', 'tag-b', 'tag-c']) {
      const input = Array.from(
        container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'),
      ).find(
        (i) => i.closest('label')?.textContent?.trim() === tag,
      );
      expect(input).toBeDefined();
      expect(input!.checked).toBe(false);
    }
  });

  it('filters rows by tag when a tag checkbox is checked', () => {
    const { container } = renderPage();
    openTagFilter(container);
    clickTagCheckbox(container, 'tag-a');
    expect(container.textContent).toContain('Alpha');
    expect(container.textContent).not.toContain('Bravo');
    expect(container.textContent).not.toContain('charlie');
    expect(container.textContent).toContain('1 of 3 terms');
  });

  it('selecting multiple tags matches rows with any selected tag (OR)', () => {
    const { container } = renderPage();
    openTagFilter(container);
    clickTagCheckbox(container, 'tag-a');
    clickTagCheckbox(container, 'tag-c');
    expect(container.textContent).toContain('Alpha');
    expect(container.textContent).toContain('charlie');
    expect(container.textContent).not.toContain('Bravo');
    expect(container.textContent).toContain('2 of 3 terms');
  });

  it('unchecking a tag removes its rows from the results', () => {
    const { container } = renderPage();
    openTagFilter(container);
    clickTagCheckbox(container, 'tag-a');
    clickTagCheckbox(container, 'tag-b');
    expect(container.textContent).toContain('Alpha');
    expect(container.textContent).toContain('Bravo');
    expect(container.textContent).toContain('2 of 3 terms');

    clickTagCheckbox(container, 'tag-b');
    expect(container.textContent).toContain('Alpha');
    expect(container.textContent).not.toContain('Bravo');
    expect(container.textContent).toContain('1 of 3 terms');
  });

  it('shows an empty state when no rows match the selected tags', () => {
    const { container } = renderPage();
    openTagFilter(container);
    clickTagCheckbox(container, 'tag-c');
    typeSearch(container, 'bravo');
    expect(container.textContent).toContain('No terms match your search.');
    expect(container.textContent).not.toContain('Bravo');
  });

  it('clears tag filters and restores all rows', () => {
    const { container } = renderPage();
    openTagFilter(container);
    clickTagCheckbox(container, 'tag-a');
    expect(container.textContent).toContain('1 of 3 terms');
    clearTagFilters(container);
    expect(container.textContent).toContain('Alpha');
    expect(container.textContent).toContain('Bravo');
    expect(container.textContent).toContain('charlie');
    expect(container.textContent).toContain('3 of 3 terms');
  });
});
