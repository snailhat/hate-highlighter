import type { Severity } from './severity';

/** One entry in `words.json` (see `dictionary/words.json` at the repo root). */
export interface DictionaryEntry {
  word: string;
  severity: Severity;
}

/**
 * Order severities are marked in: most severe first, so that a longer
 * high-severity phrase (e.g. "How long does it take for Cookie Monster
 * to eat 6 million cookies") wins over a shorter low-severity term
 * ("6 million") contained inside it.
 */
export const MARK_ORDER: readonly Severity[] = ['high', 'mid', 'low'];

/** CSS class applied to highlighted terms of each severity (see entrypoints/style.css). */
export const SEVERITY_CLASS: Record<Severity, string> = {
  low: 'hh-severity-low',
  mid: 'hh-severity-mid',
  high: 'hh-severity-high',
};

/** Split dictionary entries into word lists per severity, for the content script. */
export function groupWordsBySeverity(
  entries: readonly DictionaryEntry[],
): Record<Severity, string[]> {
  const grouped: Record<Severity, string[]> = { low: [], mid: [], high: [] };
  for (const entry of entries) {
    grouped[entry.severity].push(entry.word);
  }
  return grouped;
}
