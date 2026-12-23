/**
 * Canonical dictionary types, mirroring `dictionary/words.json` at the repo root.
 * Each entry is { terms: string[], severity: "low" | "mid" | "high", uuid?: string }.
 */
export type Severity = 'low' | 'mid' | 'high';

export interface DictionaryEntry {
  terms: string[];
  severity: Severity;
  uuid?: string;
  /** Human-readable description of the term and its significance. */
  description?: string;
  /** URLs linking to references or sources for this term. */
  sources?: string[];
  /** Categorization tags for the term (e.g., "antisemitic", "white-supremacist", "holocaust-denial"). */
  tags?: string[];
}

/** Look up a single entry by uuid, used by the per-term detail page. */
export function findEntryByUuid(
  entries: readonly DictionaryEntry[],
  uuid: string,
): DictionaryEntry | undefined {
  return entries.find((entry) => entry.uuid === uuid);
}

/** Flatten entries into individual term rows for the table view. */
export interface DictionaryRow {
  term: string;
  severity: Severity;
  uuid: string;
  tags: string[];
}

export function flattenDictionary(
  entries: readonly DictionaryEntry[],
): DictionaryRow[] {
  const rows: DictionaryRow[] = [];
  for (const entry of entries) {
    for (const term of entry.terms) {
      rows.push({
        term,
        severity: entry.severity,
        uuid: entry.uuid ?? '',
        tags: entry.tags ?? [],
      });
    }
  }
  return rows;
}
