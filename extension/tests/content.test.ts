import { describe, it, expect, beforeEach } from 'bun:test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Window } from 'happy-dom';
import {
  groupWordsBySeverity,
  MARK_ORDER,
  SEVERITY_CLASS,
  type DictionaryEntry,
} from '@/utils/dictionary';
import type { SeverityCounts } from '@/utils/severity';

// Set up a happy-dom DOM before importing mark.js (which needs `document`).
const window = new Window();
globalThis.window = window as unknown as Window & typeof globalThis;
(globalThis as any).document = window.document;
(globalThis as any).NodeFilter = window.NodeFilter;
(globalThis as any).NodeList = window.NodeList;
(globalThis as any).navigator = window.navigator;

// Import after globals are set.
const { default: Mark } = await import('mark.js');

const ENTRIES: DictionaryEntry[] = [
  { word: 'Abie', severity: 'high' },
  { word: 'Kike', severity: 'high' },
  { word: 'Globalists', severity: 'mid' },
  { word: 'Greedy', severity: 'low' },
];

function setupPage(html: string): void {
  const container = window.document.createElement('div');
  container.innerHTML = html;
  window.document.body.appendChild(container);
}

/** Mirrors the content script: mark per severity, most severe first, count each. */
async function markBySeverity(entries: readonly DictionaryEntry[]): Promise<SeverityCounts> {
  const grouped = groupWordsBySeverity(entries);
  const counts: SeverityCounts = { low: 0, mid: 0, high: 0 };
  const instance = new (Mark as any)(window.document.body);
  for (const severity of MARK_ORDER) {
    const words = grouped[severity];
    if (words.length === 0) continue;
    await new Promise<void>((resolvePromise) => {
      instance.mark(words, {
        exclude: ['script', 'style', 'mark'],
        separateWordSearch: false,
        accuracy: 'partially',
        className: SEVERITY_CLASS[severity],
        done: (total: number) => {
          counts[severity] = total;
          resolvePromise();
        },
      });
    });
  }
  return counts;
}

describe('groupWordsBySeverity', () => {
  it('splits entries into word lists per severity', () => {
    expect(groupWordsBySeverity(ENTRIES)).toEqual({
      low: ['Greedy'],
      mid: ['Globalists'],
      high: ['Abie', 'Kike'],
    });
  });

  it('marks most severe first', () => {
    expect(MARK_ORDER).toEqual(['high', 'mid', 'low']);
  });
});

describe('content script highlighting', () => {
  beforeEach(() => {
    window.document.body.innerHTML = '';
  });

  it('wraps dictionary words in <mark> elements and counts per severity', async () => {
    setupPage('<p>Abie was Greedy and the Globalists took Kike money</p>');
    const counts = await markBySeverity(ENTRIES);
    const marks = window.document.querySelectorAll('mark');
    expect(marks.length).toBe(4);
    expect(counts).toEqual({ low: 1, mid: 1, high: 2 });
  });

  it('tags each <mark> with its severity class', async () => {
    setupPage('<p>Abie was Greedy and the Globalists took Kike money</p>');
    await markBySeverity(ENTRIES);
    expect(window.document.querySelectorAll(`mark.${SEVERITY_CLASS.high}`).length).toBe(2);
    expect(window.document.querySelectorAll(`mark.${SEVERITY_CLASS.mid}`).length).toBe(1);
    expect(window.document.querySelectorAll(`mark.${SEVERITY_CLASS.low}`).length).toBe(1);
    // Every mark carries exactly one severity class
    for (const mark of window.document.querySelectorAll('mark')) {
      const classes = Object.values(SEVERITY_CLASS).filter((c) => mark.classList.contains(c));
      expect(classes.length).toBe(1);
    }
  });

  it('does not double-count a low term inside an already-marked high phrase', async () => {
    setupPage('<p>How long does it take for Cookie Monster to eat 6 million cookies</p>');
    const counts = await markBySeverity([
      { word: 'How long does it take for Cookie Monster to eat 6 million cookies', severity: 'high' },
      { word: '6 million', severity: 'low' },
    ]);
    expect(counts).toEqual({ low: 0, mid: 0, high: 1 });
    // No nested <mark> elements, and the surviving mark is the high one
    expect(window.document.querySelectorAll('mark mark').length).toBe(0);
    expect(window.document.querySelectorAll(`mark.${SEVERITY_CLASS.high}`).length).toBe(1);
    expect(window.document.querySelectorAll(`mark.${SEVERITY_CLASS.low}`).length).toBe(0);
  });

  it('does not mark plain words', async () => {
    setupPage('<p>hello world</p>');
    const counts = await markBySeverity(ENTRIES);
    expect(window.document.querySelectorAll('mark').length).toBe(0);
    expect(counts).toEqual({ low: 0, mid: 0, high: 0 });
  });
});

describe('dictionary/words.json', () => {
  const wordsPath = fileURLToPath(new URL('../../dictionary/words.json', import.meta.url));
  const entries = JSON.parse(readFileSync(wordsPath, 'utf8')) as DictionaryEntry[];
  const SEVERITIES = new Set(['low', 'mid', 'high']);

  it('is a non-empty array of { word, severity } entries', () => {
    expect(Array.isArray(entries)).toBe(true);
    expect(entries.length).toBeGreaterThan(0);
    for (const entry of entries) {
      expect(typeof entry.word).toBe('string');
      expect(entry.word.trim().length).toBeGreaterThan(0);
      expect(SEVERITIES.has(entry.severity)).toBe(true);
    }
  });

  it('has no duplicate words', () => {
    const words = entries.map((e) => e.word);
    expect(new Set(words).size).toBe(words.length);
  });

  it('contains terms at every severity', () => {
    const severities = new Set(entries.map((e) => e.severity));
    expect(severities).toEqual(new Set(['low', 'mid', 'high']));
  });
});
