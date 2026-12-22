import type Mark from 'mark.js';
import type { Severity, SeverityCounts, SeverityToggles } from './severity';

/** All severity levels, least to most severe. */
export const SEVERITIES: readonly Severity[] = ['low', 'mid', 'high'];

/** One entry in `words.json` (see `dictionary/words.json` at the repo root). */
export interface DictionaryEntry {
  terms: readonly string[];
  severity: Severity;
  uuid?: string;
  /** Human-readable description of the term and its significance. */
  description?: string;
  /** URL linking to a reference or source for this term. */
  source_url?: string;
  /** Categorization tags for the term (e.g., "antisemitic", "white-supremacist", "holocaust-denial"). */
  tags?: string[];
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
    grouped[entry.severity].push(...entry.terms);
  }
  return grouped;
}

/**
 * Filter dictionary entries down to those whose severity is enabled,
 * respecting the master toggle. When the master toggle is off, no
 * entries are returned.
 */
export function filterEntriesByToggles(
  entries: readonly DictionaryEntry[],
  toggles: SeverityToggles,
): DictionaryEntry[] {
  if (!toggles.master) return [];
  return entries.filter((entry) => toggles.enabled[entry.severity]);
}

/**
 * Highlight all dictionary entries in the mark.js instance's context,
 * most severe first, tagging each match with its severity class.
 * Returns the per-severity match counts.
 */
export async function markBySeverity(
  instance: Mark,
  entries: readonly DictionaryEntry[],
): Promise<SeverityCounts> {
  const grouped = groupWordsBySeverity(entries);
  const counts: SeverityCounts = { low: 0, mid: 0, high: 0 };

  // 'mark' in exclude stops later passes from re-matching (and
  // double-counting) text already wrapped by earlier ones.
  for (const severity of MARK_ORDER) {
    const words = grouped[severity];
    if (words.length === 0) continue;
    await new Promise<void>((resolve) => {
      instance.mark(words, {
        exclude: ['script', 'style', 'mark'],
        separateWordSearch: false,
        accuracy: 'partially',
        className: SEVERITY_CLASS[severity],
        done: (totalMatches) => {
          counts[severity] = totalMatches;
          resolve();
        },
      });
    });
  }

  return counts;
}
