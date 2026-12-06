import { describe, it, expect, beforeEach } from 'bun:test';
import { Window } from 'happy-dom';

// Set up a happy-dom DOM before importing mark.js (which needs `document`).
const window = new Window();
globalThis.window = window as unknown as Window & typeof globalThis;
(globalThis as any).document = window.document;
(globalThis as any).NodeFilter = window.NodeFilter;
(globalThis as any).NodeList = window.NodeList;
(globalThis as any).navigator = window.navigator;

// Import after globals are set.
const { default: Mark } = await import('mark.js');
const words = [
  'Abie',
  'Ashki-nazi',
  'Christ-killer',
  'Kike',
];

function setupPage(html: string): void {
  const container = window.document.createElement('div');
  container.innerHTML = html;
  window.document.body.appendChild(container);
}

describe('content script highlighting', () => {
  beforeEach(() => {
    // Fresh DOM per test
    window.document.body.innerHTML = '';
  });

  it('wraps dictionary words in <mark> elements', async () => {
    setupPage('<p>Abie was here and Kike too</p>');
    const instance = new (Mark as any)(window.document.body);
    const counts: any[] = [];
    instance.mark(words, {
      done: (total: number) => counts.push(total),
    });
    await new Promise((r) => setTimeout(r, 50));
    const marks = window.document.querySelectorAll('mark');
    expect(marks.length).toBeGreaterThan(0);
  });

  it('does not mark plain words', async () => {
    setupPage('<p>hello world</p>');
    const instance = new (Mark as any)(window.document.body);
    instance.mark(words, { done: () => {} });
    await new Promise((r) => setTimeout(r, 50));
    const marks = window.document.querySelectorAll('mark');
    expect(marks.length).toBe(0);
  });
});
