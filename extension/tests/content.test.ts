import { describe, it, expect, beforeEach } from 'bun:test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  groupWordsBySeverity,
  MARK_ORDER,
  SEVERITIES,
  SEVERITY_CLASS,
  markBySeverity,
  type DictionaryEntry,
} from '@/utils/dictionary';
import { setupDom } from './setup-dom';

// Set up DOM globals before importing mark.js (which needs `document`).
const window = setupDom();
const { default: Mark } = await import('mark.js');

const ENTRIES: DictionaryEntry[] = [
  { terms: ['Abie'], severity: 'high' },
  { terms: ['Kike'], severity: 'high' },
  { terms: ['Globalists'], severity: 'mid' },
  { terms: ['Greedy'], severity: 'low' },
];

function setupPage(html: string): void {
  const container = window.document.createElement('div');
  container.innerHTML = html;
  window.document.body.appendChild(container);
}

function newMarker(): InstanceType<typeof Mark> {
  // happy-dom's HTMLElement is a distinct type from lib.dom's; mark.js
  // only needs a real DOM root, so bridge the two at this boundary.
  return new Mark(window.document.body as unknown as HTMLElement);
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
    const counts = await markBySeverity(newMarker(), ENTRIES);
    const marks = window.document.querySelectorAll('mark');
    expect(marks.length).toBe(4);
    expect(counts).toEqual({ low: 1, mid: 1, high: 2 });
  });

  it('tags each <mark> with its severity class', async () => {
    setupPage('<p>Abie was Greedy and the Globalists took Kike money</p>');
    await markBySeverity(newMarker(), ENTRIES);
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
    const counts = await markBySeverity(newMarker(), [
      { terms: ['How long does it take for Cookie Monster to eat 6 million cookies'], severity: 'high' },
      { terms: ['6 million'], severity: 'low' },
    ]);
    expect(counts).toEqual({ low: 0, mid: 0, high: 1 });
    // No nested <mark> elements, and the surviving mark is the high one
    expect(window.document.querySelectorAll('mark mark').length).toBe(0);
    expect(window.document.querySelectorAll(`mark.${SEVERITY_CLASS.high}`).length).toBe(1);
    expect(window.document.querySelectorAll(`mark.${SEVERITY_CLASS.low}`).length).toBe(0);
  });

  it('does not mark plain words', async () => {
    setupPage('<p>hello world</p>');
    const counts = await markBySeverity(newMarker(), ENTRIES);
    expect(window.document.querySelectorAll('mark').length).toBe(0);
    expect(counts).toEqual({ low: 0, mid: 0, high: 0 });
  });
});

describe('aliases support', () => {
  it('groups terms into word lists per severity', () => {
    const entries: DictionaryEntry[] = [
      { terms: ['Hebe', 'Heeb'], severity: 'high' },
      { terms: ['Kike'], severity: 'high' },
      { terms: ['Greedy'], severity: 'low' },
    ];
    expect(groupWordsBySeverity(entries)).toEqual({
      low: ['Greedy'],
      mid: [],
      high: ['Hebe', 'Heeb', 'Kike'],
    });
  });

  it('highlights all terms with severity most-severe first', async () => {
    window.document.body.innerHTML = '';
    setupPage('<p>Hebe said something Heeb-like</p>');
    const counts = await markBySeverity(newMarker(), [
      { terms: ['Hebe', 'Heeb'], severity: 'high' },
    ]);
    expect(counts).toEqual({ low: 0, mid: 0, high: 2 });
    const marks = window.document.querySelectorAll('mark');
    expect(marks.length).toBe(2);
    for (const mark of marks) {
      expect(mark.classList.contains(SEVERITY_CLASS.high)).toBe(true);
    }
  });
});

describe('dictionary/words.json', () => {
  const wordsPath = fileURLToPath(new URL('../../dictionary/words.json', import.meta.url));
  const entries = JSON.parse(readFileSync(wordsPath, 'utf8')) as DictionaryEntry[];

  it('is a non-empty array of { terms, severity } entries', () => {
    expect(Array.isArray(entries)).toBe(true);
    expect(entries.length).toBeGreaterThan(0);
    for (const entry of entries) {
      expect(Array.isArray(entry.terms)).toBe(true);
      expect(entry.terms.length).toBeGreaterThan(0);
      for (const term of entry.terms) {
        expect(typeof term).toBe('string');
        expect(term.trim().length).toBeGreaterThan(0);
      }
      expect(SEVERITIES.includes(entry.severity)).toBe(true);
    }
  });

  it('has no duplicate terms (including within terms)', () => {
    const words = entries.flatMap((e) => e.terms);
    expect(new Set(words).size).toBe(words.length);
  });

  it('contains terms at every severity', () => {
    const severities = new Set(entries.map((e) => e.severity));
    expect(severities).toEqual(new Set(SEVERITIES));
  });
});
