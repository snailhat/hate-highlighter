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