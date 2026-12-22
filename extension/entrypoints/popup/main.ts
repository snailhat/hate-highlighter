import {
  getSeverityCounts,
  type Severity,
  getSeverityToggles,
  setSeverityToggles,
  type SeverityToggles,
} from '@/utils/severity';
import { SEVERITIES } from '@/utils/dictionary';

function renderCount(severity: Severity, count: number): void {
  const element = document.querySelector<HTMLElement>(
    `.severity--${severity} .severity__count`
  );
  if (element) {
    element.textContent = String(count);
  }
}

function renderToggle(severity: Severity, checked: boolean): void {
  const element = document.querySelector<HTMLInputElement>(
    `#toggle-${severity}`
  );
  if (element) {
    element.checked = checked;
  }
}

/** Initialize the popup UI - reads counts and toggle state from storage. */
export async function main(): Promise<void> {
  const counts = await getSeverityCounts();
  renderCount('low', counts.low);
  renderCount('mid', counts.mid);
  renderCount('high', counts.high);

  const toggles = await getSeverityToggles();
  const masterToggle = document.querySelector<HTMLInputElement>('#toggle-master');
  if (masterToggle) masterToggle.checked = toggles.master;
  renderToggle('low', toggles.enabled.low);
  renderToggle('mid', toggles.enabled.mid);
  renderToggle('high', toggles.enabled.high);

  async function saveToggles(update: Partial<SeverityToggles>): Promise<void> {
    const next: SeverityToggles = {
      ...toggles,
      ...update,
      enabled: { ...toggles.enabled, ...(update.enabled ?? {}) },
    };
    await setSeverityToggles(next);
  }

  masterToggle?.addEventListener('change', () => {
    saveToggles({ master: masterToggle.checked });
  });

    for (const severity of SEVERITIES) {
    const toggle = document.querySelector<HTMLInputElement>(`#toggle-${severity}`);
    toggle?.addEventListener('change', () => {
      const enabled: Record<Severity, boolean> = { ...toggles.enabled, [severity]: toggle.checked };
      saveToggles({ enabled });
    });
  }
}

void main();