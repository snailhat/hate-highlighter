import { getSeverityCounts, type Severity } from '@/utils/severity';

function renderCount(severity: Severity, count: number): void {
  const element = document.querySelector<HTMLElement>(
    `.severity--${severity} .severity__count`
  );
  if (element) {
    element.textContent = String(count);
  }
}

async function main(): Promise<void> {
  const counts = await getSeverityCounts();
  renderCount('low', counts.low);
  renderCount('mid', counts.mid);
  renderCount('high', counts.high);
}

void main();