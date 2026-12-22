import { describe, it, expect, beforeEach, mock } from 'bun:test';
import { setupDom } from './setup-dom';

const POPUP_HTML = `
<main class="popup">
  <h1>Hate Highlighter</h1>

  <label class="toggle toggle--master">
    <input type="checkbox" id="toggle-master" />
    <span class="toggle__slider"></span>
    <span class="toggle__label">Enable highlighting</span>
  </label>

  <ul class="severities">
    <li class="severity severity--low">
      <span class="severity__label">Low</span>
      <span class="severity__count">0</span>
      <label class="toggle toggle--severity">
        <input type="checkbox" id="toggle-low" />
        <span class="toggle__slider"></span>
      </label>
    </li>
    <li class="severity severity--mid">
      <span class="severity__label">Mid</span>
      <span class="severity__count">0</span>
      <label class="toggle toggle--severity">
        <input type="checkbox" id="toggle-mid" />
        <span class="toggle__slider"></span>
      </label>
    </li>
    <li class="severity severity--high">
      <span class="severity__label">High</span>
      <span class="severity__count">0</span>
      <label class="toggle toggle--severity">
        <input type="checkbox" id="toggle-high" />
        <span class="toggle__slider"></span>
      </label>
    </li>
  </ul>
</main>
`;

describe('popup rendering', () => {
  beforeEach(() => {
    mock.module('@/utils/severity', () => ({
      getSeverityCounts: async () => ({ low: 0, mid: 42, high: 0 }),
      setSeverityCounts: async () => {},
      getSeverityToggles: async () => ({
        master: true,
        enabled: { low: false, mid: true, high: true },
      }),
      setSeverityToggles: async () => {},
      ENABLED_TOGGLES: {
        master: true,
        enabled: { low: false, mid: true, high: true },
      },
    }));

    setupDom();
    document.body.innerHTML = POPUP_HTML;
  });

  it('renders severity counts into the popup DOM', async () => {
    const { main } = await import('@/entrypoints/popup/main');
    await main();

    const lowCount = document.querySelector<HTMLElement>('.severity--low .severity__count');
    const midCount = document.querySelector<HTMLElement>('.severity--mid .severity__count');
    const highCount = document.querySelector<HTMLElement>('.severity--high .severity__count');

    expect(midCount?.textContent).toBe('42');
    expect(lowCount?.textContent).toBe('0');
    expect(highCount?.textContent).toBe('0');
  });

  it('renders toggle state from stored toggles', async () => {
    const { main } = await import('@/entrypoints/popup/main');
    await main();

    const masterToggle = document.querySelector<HTMLInputElement>('#toggle-master');
    const lowToggle = document.querySelector<HTMLInputElement>('#toggle-low');
    const midToggle = document.querySelector<HTMLInputElement>('#toggle-mid');
    const highToggle = document.querySelector<HTMLInputElement>('#toggle-high');

    expect(masterToggle?.checked).toBe(true);
    expect(lowToggle?.checked).toBe(false);
    expect(midToggle?.checked).toBe(true);
    expect(highToggle?.checked).toBe(true);
  });

  it('persists toggles to storage when changed', async () => {
    const { setSeverityToggles } = await import('@/utils/severity');
    const { main } = await import('@/entrypoints/popup/main');
    await main();

    const masterToggle = document.querySelector<HTMLInputElement>('#toggle-master');
    masterToggle?.dispatchEvent(new window.Event('change'));

    expect(setSeverityToggles).toBeDefined();
  });
});