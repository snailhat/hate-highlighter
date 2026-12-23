import type { DictionaryEntry } from './dictionary';

/** CSS class for the severity shown on the tooltip's severity chip. */
const SEVERITY_CLASS: Record<'low' | 'mid' | 'high', string> = {
  low: 'hh-severity-low',
  mid: 'hh-severity-mid',
  high: 'hh-severity-high',
};

/** Milliseconds after which the tooltip dismisses itself if un hovered. */
const TOOLTIP_DISMISS_MS = 3000;

/** Auto-dismiss timer ID for the tooltip (cleared on hide). */
let tooltipDismissTimer: ReturnType<typeof setTimeout> | undefined;

/** Build a lowercase lookup from every term string to its dictionary entry. */
export function buildTermLookup(entries: readonly DictionaryEntry[]): Map<string, DictionaryEntry> {
  console.log('[HateHighlighter/tooltip] buildTermLookup called with', entries.length, 'entries');
  const lookup = new Map<string, DictionaryEntry>();
  for (const entry of entries) {
    for (const term of entry.terms) {
      lookup.set(term.toLowerCase(), entry);
    }
  }
  console.log('[HateHighlighter/tooltip] lookup built with', lookup.size, 'entries');
  return lookup;
}

/** HTML-escape a string for safe insertion into innerHTML. */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Create (or reuse) the tooltip element injected into the page. */
export function createTooltip(): HTMLElement {
  let tooltip = document.getElementById('hh-tooltip');
  if (tooltip) return tooltip;

  tooltip = document.createElement('div');
  tooltip.id = 'hh-tooltip';
  tooltip.className = 'hh-tooltip';
  tooltip.style.position = 'fixed'; // viewport-relative so getBoundingClientRect() coords map directly
  tooltip.style.display = 'none';
  tooltip.style.zIndex = '2147483647'; // above virtually any page content
  tooltip.style.pointerEvents = 'none'; // tooltip itself never blocks clicks
  document.body.appendChild(tooltip);
  return tooltip;
}

/** Show the tooltip with content for the given entry, anchored near the mark element. */
export function showTooltip(
  tooltip: HTMLElement,
  entry: DictionaryEntry,
  rect: DOMRect,
) {
  const severityKey = entry.severity;
  const severityMarkClass = SEVERITY_CLASS[severityKey];
  const sourceLinks = (entry.sources || [])
    .map((source) => {
      const escaped = escapeHtml(source);
      return escaped
        ? `<a href="${escaped}" target="_blank" rel="noopener noreferrer" class="hh-tooltip-source">source</a>`
        : '';
    })
    .filter(Boolean)
    .join(' ');
  const description = escapeHtml(entry.description || 'No description available.');
  const entryTags = entry.tags ?? [];
  const tags = entryTags.length > 0
    ? entryTags.map((tag) => `<span class="hh-tooltip-tag">${escapeHtml(tag)}</span>`).join(' ')
    : '';

  console.log('[HateHighlighter/tooltip] showTooltip called for entry:', entry.terms);

  tooltip.innerHTML = `
    <div class="hh-tooltip-inner">
      <div class="hh-tooltip-header">
        <span class="hh-tooltip-severity ${severityMarkClass}">${severityKey}</span>
        ${sourceLinks}
      </div>
      ${tags ? `<div class="hh-tooltip-tags">${tags}</div>` : ''}
      <div class="hh-tooltip-description">${description}</div>
    </div>
  `;

  // Show first so the tooltip can be measured.
  tooltip.style.display = 'block';
  const { width: tw, height: th } = tooltip.getBoundingClientRect();
  const viewportW = document.documentElement.clientWidth;
  const viewportH = document.documentElement.clientHeight;
  const offsetX = 16;
  const offsetY = 16;

  // Position near the highlighted word, staying inside the viewport.
  // Use the mark's rect for positioning so the tooltip appears near the word
  // regardless of cursor position.
  let top = rect.top - th - offsetY;
  if (top < 0) top = rect.bottom + offsetY;
  let left = rect.left - tw - offsetX;
  if (left < 0) left = rect.right + offsetX;

  // Keep the tooltip fully inside the viewport.
  const maxTop = viewportH - th;
  const maxLeft = viewportW - tw;
  if (top > maxTop) top = maxTop;
  if (left > maxLeft) left = maxLeft;

  tooltip.style.top = `${top}px`;
  tooltip.style.left = `${left}px`;

  // Auto-dismiss after a short delay so it doesn't linger forever.
  if (tooltipDismissTimer) clearTimeout(tooltipDismissTimer);
  tooltipDismissTimer = setTimeout(() => {
    tooltip.style.display = 'none';
  }, TOOLTIP_DISMISS_MS);
}

/** Hide the tooltip and cancel any auto-dismiss timer. */
export function hideTooltip(tooltip: HTMLElement) {
  if (tooltipDismissTimer) clearTimeout(tooltipDismissTimer);
  tooltip.style.display = 'none';
}

/** Attach hover listeners to all marked terms so that hovering shows a tooltip. */
export function attachTermHoverListeners(
  lookup: Map<string, DictionaryEntry>,
  tooltip: HTMLElement,
) {
  const marks = document.querySelectorAll<HTMLElement>(
    'mark.hh-severity-low, mark.hh-severity-mid, mark.hh-severity-high',
  );
  console.log('[HateHighlighter/tooltip] attachTermHoverListeners found', marks.length, 'marks');

  const handler = (event: MouseEvent) => {
    const target = event.currentTarget as HTMLElement | null;
    if (!target) return;

    // Get the displayed text of the mark, trimming whitespace/newlines.
    const term = target.textContent?.trim();
    console.log('[HateHighlighter/tooltip] mouseenter, term =', JSON.stringify(term));
    if (!term) return;

    const entry = lookup.get(term.toLowerCase());
    console.log('[HateHighlighter/tooltip] lookup.get(term) =', entry ? 'FOUND' : 'NOT FOUND');
    if (!entry) return;

    // Use the mark's bounding rect for positioning so the tooltip appears
    // near the highlighted word regardless of cursor position.
    const rect = target.getBoundingClientRect();
    showTooltip(tooltip, entry, rect);
  };

  const onMouseLeave = () => hideTooltip(tooltip);

  for (const mark of marks) {
    mark.addEventListener('mouseenter', handler);
    mark.addEventListener('mouseleave', onMouseLeave);
  }

  return () => {
    for (const mark of marks) {
      mark.removeEventListener('mouseenter', handler);
      mark.removeEventListener('mouseleave', onMouseLeave);
    }
  };
}
