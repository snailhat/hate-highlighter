import { describe, it, expect, beforeEach, mock } from 'bun:test';
import { Window } from 'happy-dom';

// Mock the storage module so getSeverityCounts returns known values
// instead of trying to access browser.storage outside the extension runtime.
mock.module('@/utils/severity', () => ({
  getSeverityCounts: async () => ({ low: 0, mid: 42, high: 0 }),
  setSeverityCounts: async () => {},
}));

const POPUP_HTML = `
<main class="popup">
  <h1>Hate Highlighter</h1>
  <ul class="severities">
    <li class="severity severity--low">
      <span class="severity__label">Low</span>
      <span class="severity__count">0</span>
    </li>
    <li class="severity severity--mid">
      <span class="severity__label">Mid</span>
      <span class="severity__count">0</span>
    </li>
    <li class="severity severity--high">
      <span class="severity__label">High</span>
      <span class="severity__count">0</span>
    </li>
  </ul>
</main>
`;

describe('popup rendering', () => {
  beforeEach(() => {
    // Set up a happy-dom DOM with the popup HTML, so that when the
    // popup module runs `void main()`, the DOM elements exist.
    const window = new Window();
    globalThis.window = window as unknown as Window & typeof globalThis;
    globalThis.document = window.document;
    document.body.innerHTML = POPUP_HTML;
  });

  it('renders severity counts into the popup DOM', async () => {
    // Import after the DOM is set up — void main() will run with the mocked data
    await import('@/entrypoints/popup/main');

    // main() called renderCount for each severity with the mocked counts
    const lowCount = document.querySelector<HTMLElement>('.severity--low .severity__count');
    const midCount = document.querySelector<HTMLElement>('.severity--mid .severity__count');
    const highCount = document.querySelector<HTMLElement>('.severity--high .severity__count');

    // mid should be 42 from the mock; low/high should be 0
    expect(midCount?.textContent).toBe('42');
    expect(lowCount?.textContent).toBe('0');
    expect(highCount?.textContent).toBe('0');
  });
});
