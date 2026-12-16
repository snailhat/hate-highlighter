/**
 * Utility functions for converting severity counts into badge text
 * and background color. Extracted for unit-testability.
 */

import type { SeverityCounts } from './severity';

/** Colors matching the popup palette (from issue #8). */
const SEVERITY_COLORS: Record<'low' | 'mid' | 'high', string> = {
  low: '#1d4ed8',   // blue
  mid: '#b45309',   // amber
  high: '#b91c1c',  // red
};

/** Order of severity from least to most. */
export const SEVERITY_ORDER: readonly ('low' | 'mid' | 'high')[] = ['low', 'mid', 'high'];

/**
 * Convert severity counts to the badge text shown on the toolbar icon.
 * Returns the total count as a string, or empty string if zero.
 */
export function countsToBadgeText(counts: SeverityCounts): string {
  const total = counts.low + counts.mid + counts.high;
  return total > 0 ? String(total) : '';
}

/**
 * Convert severity counts to the badge background color, based on the
 * highest severity present. Returns undefined if no matches (badge hidden).
 */
export function countsToBackgroundColor(counts: SeverityCounts): string | undefined {
  for (const severity of ['high', 'mid', 'low'] as const) {
    if (counts[severity] > 0) {
      return SEVERITY_COLORS[severity];
    }
  }
  return undefined;
}