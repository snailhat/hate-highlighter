import { storage } from '#imports';

export type Severity = 'low' | 'mid' | 'high';

export interface SeverityCounts {
  low: number;
  mid: number;
  high: number;
}

export const EMPTY_COUNTS: SeverityCounts = { low: 0, mid: 0, high: 0 };

const STORAGE_KEY = 'local:severityCounts';

export const severityCounts = storage.defineItem<SeverityCounts>(STORAGE_KEY, {
  fallback: EMPTY_COUNTS,
});

export async function getSeverityCounts(): Promise<SeverityCounts> {
  return (await severityCounts.getValue()) ?? EMPTY_COUNTS;
}

export async function setSeverityCounts(counts: SeverityCounts): Promise<void> {
  await severityCounts.setValue(counts);
}

/** Per-severity enabled state and master toggle for highlighting. */
export interface SeverityToggles {
  /** When false, no terms are highlighted (entire extension disabled). */
  master: boolean;
  /** Per-severity enable/disable. Keys are 'low' | 'mid' | 'high'. */
  enabled: Record<Severity, boolean>;
}

/** Default toggles: master on, low off, mid and high on. */
export const ENABLED_TOGGLES: SeverityToggles = {
  master: true,
  enabled: { low: false, mid: true, high: true },
};

const STORAGE_KEY_TOGGLES = 'local:severityToggles';

export const severityToggles = storage.defineItem<SeverityToggles>(
  STORAGE_KEY_TOGGLES,
  {
    fallback: ENABLED_TOGGLES,
  }
);

/** Read the per-severity toggle state. */
export async function getSeverityToggles(): Promise<SeverityToggles> {
  return (await severityToggles.getValue()) ?? ENABLED_TOGGLES;
}

/** Set the per-severity toggle state. */
export async function setSeverityToggles(
  toggles: SeverityToggles
): Promise<void> {
  await severityToggles.setValue(toggles);
}