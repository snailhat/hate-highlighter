import { describe, it, expect, beforeEach } from 'bun:test';
import {
  buildTermLookup,
  escapeHtml,
  createTooltip,
  showTooltip,
  hideTooltip,
  attachTermHoverListeners,
} from '@/utils/tooltip';
import type { DictionaryEntry } from '@/utils/dictionary';
import { setupDom } from './setup-dom';

const window = setupDom();

/** Create a minimal DOMRect-like object for showTooltip positioning. */
function makeRect(x: number, y: number, width: number, height: number): DOMRect {
  return {
    x,
    y,
    top: y,
    left: x,
    right: x + width,
    bottom: y + height,
    width,
    height,
  } as DOMRect;
}

const ENTRIES: DictionaryEntry[] = [
  { terms: ['Abie'], severity: 'high', description: "Mocking form of Abraham", source_url: 'https://example.org/abie' },
  { terms: ['Kike'], severity: 'high', description: 'An ethnic slur against Jews', source_url: 'https://example.org/kike' },
  { terms: ['Globalists'], severity: 'mid', description: 'A dog-whistle for Jewish people', source_url: 'https://example.org/globalists' },
  { terms: ['Greedy'], severity: 'low', description: 'A stereotype about Jews', source_url: undefined },
];

describe('buildTermLookup', () => {
  it('maps every term string to its dictionary entry', () => {
    const lookup = buildTermLookup(ENTRIES);
    expect(lookup.size).toBe(4);
    expect(lookup.get('abie')?.severity).toBe('high');
    expect(lookup.get('globalists')?.severity).toBe('mid');
    expect(lookup.get('greedy')?.severity).toBe('low');
  });

  it('aliases map to the same entry', () => {
    const entries: DictionaryEntry[] = [
      { terms: ['Hebe', 'Heeb'], severity: 'high', description: 'slur', source_url: 'https://example.org' },
    ];
    const lookup = buildTermLookup(entries);
    expect(lookup.get('hebe')).toBe(lookup.get('heeb'));
    expect(lookup.get('hebe')?.terms).toEqual(['Hebe', 'Heeb']);
  });

  it('returns empty map for no entries', () => {
    expect(buildTermLookup([])).toEqual(new Map());
  });
});

describe('escapeHtml', () => {
  it('escapes HTML special characters', () => {
    expect(escapeHtml('<script>alert("x")</script>')).toBe(
      '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;',
    );
  });

  it('returns plain text unchanged when no special chars', () => {
    expect(escapeHtml('No description available.')).toBe('No description available.');
  });

  it('handles empty string', () => {
    expect(escapeHtml('')).toBe('');
  });
});

describe('tooltip rendering', () => {
  let tooltip: HTMLElement;

  beforeEach(() => {
    window.document.body.innerHTML = '';
    tooltip = createTooltip();
  });

  it('renders description, severity chip, and source link', () => {
    showTooltip(tooltip, ENTRIES[0], makeRect(0, 0, 100, 100));

    const inner = tooltip.querySelector('.hh-tooltip-inner');
    expect(inner).not.toBeNull();
    expect(tooltip.style.display).toBe('block');

    const severityChip = tooltip.querySelector('.hh-tooltip-severity.hh-severity-high');
    expect(severityChip?.textContent).toBe('high');
    expect(severityChip?.classList.contains('hh-severity-high')).toBe(true);

    const desc = tooltip.querySelector('.hh-tooltip-description');
    expect(desc?.textContent).toBe("Mocking form of Abraham");

    const source = tooltip.querySelector('.hh-tooltip-source');
    expect(source).not.toBeNull();
    expect(source?.getAttribute('href')).toBe('https://example.org/abie');
  });

  it('renders mid severity chip', () => {
    showTooltip(tooltip, ENTRIES[2], makeRect(0, 0, 100, 100));
    const chip = tooltip.querySelector('.hh-tooltip-severity.hh-severity-mid');
    expect(chip?.textContent).toBe('mid');
  });

  it('renders low severity chip', () => {
    showTooltip(tooltip, ENTRIES[3], makeRect(0, 0, 100, 100));
    const chip = tooltip.querySelector('.hh-tooltip-severity.hh-severity-low');
    expect(chip?.textContent).toBe('low');
  });

  it('shows placeholder description when none provided', () => {
    const entry: DictionaryEntry = { terms: ['Foo'], severity: 'high' };
    showTooltip(tooltip, entry, makeRect(0, 0, 100, 100));
    const desc = tooltip.querySelector('.hh-tooltip-description');
    expect(desc?.textContent).toBe('No description available.');
    // No source link when source_url is undefined
    expect(tooltip.querySelector('.hh-tooltip-source')).toBeNull();
  });

  it('hides the tooltip', () => {
    showTooltip(tooltip, ENTRIES[0], makeRect(0, 0, 100, 100));
    expect(tooltip.style.display).toBe('block');
    hideTooltip(tooltip);
    expect(tooltip.style.display).toBe('none');
  });
});

describe('attachTermHoverListeners', () => {
  let tooltip: HTMLElement;
  let lookup: Map<string, DictionaryEntry>;

  beforeEach(() => {
    window.document.body.innerHTML = '';
    tooltip = createTooltip();
    lookup = buildTermLookup(ENTRIES);
  });

  it('shows tooltip on mouseenter and hides on mouseleave', () => {
    window.document.body.innerHTML = `
      <p>
        <mark class="hh-severity-high">Abie</mark> was
        <mark class="hh-severity-low">Greedy</mark> here
      </p>
    `;

    const cleanup = attachTermHoverListeners(lookup, tooltip);

    const abie = window.document.querySelector('mark.hh-severity-high');
    const greedy = window.document.querySelector('mark.hh-severity-low');

    abie!.dispatchEvent(new window.MouseEvent('mouseenter', { clientX: 50, clientY: 50 }));
    expect(tooltip.style.display).toBe('block');
    expect(tooltip.querySelector('.hh-tooltip-description')?.textContent).toBe("Mocking form of Abraham");
    expect(tooltip.querySelector('.hh-tooltip-severity')?.textContent).toBe('high');

    // Hovering another term swaps the tooltip content
    greedy!.dispatchEvent(new window.MouseEvent('mouseenter', { clientX: 200, clientY: 200 }));
    expect(tooltip.querySelector('.hh-tooltip-description')?.textContent).toBe('A stereotype about Jews');

    abie!.dispatchEvent(new window.MouseEvent('mouseleave'));
    expect(tooltip.style.display).toBe('none');

    cleanup();
  });

  it('does not show tooltip when term is not in dictionary', () => {
    window.document.body.innerHTML = `<mark class="hh-severity-high">UnknownTerm</mark>`;
    attachTermHoverListeners(lookup, tooltip);

    const mark = window.document.querySelector('mark')!;
    mark.dispatchEvent(new window.MouseEvent('mouseenter', { clientX: 10, clientY: 10 }));
    expect(tooltip.style.display).toBe('none');
  });

  it('does not crash on marks without text content', () => {
    window.document.body.innerHTML = `<mark class="hh-severity-high"></mark>`;
    const cleanup = attachTermHoverListeners(lookup, tooltip);

    const mark = window.document.querySelector('mark')!;
    expect(() => mark.dispatchEvent(new window.MouseEvent('mouseenter', { clientX: 0, clientY: 0 }))).not.toThrow();
    expect(tooltip.style.display).toBe('none');

    cleanup();
  });
});
