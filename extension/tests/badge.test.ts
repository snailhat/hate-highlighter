import { describe, it, expect } from 'bun:test';
import {
  countsToBadgeText,
  countsToBackgroundColor,
  SEVERITY_ORDER,
} from '@/utils/badge';
import type { SeverityCounts } from '@/utils/severity';

const BASE_COUNTS: SeverityCounts = { low: 0, mid: 0, high: 0 };

describe('countsToBadgeText', () => {
  it('returns empty string for zero counts', () => {
    expect(countsToBadgeText(BASE_COUNTS)).toBe('');
  });

  it('returns total as string for positive counts', () => {
    expect(countsToBadgeText({ low: 1, mid: 0, high: 0 })).toBe('1');
    expect(countsToBadgeText({ low: 2, mid: 3, high: 5 })).toBe('10');
  });

  it('only sums non-zero severities', () => {
    expect(countsToBadgeText({ low: 0, mid: 2, high: 0 })).toBe('2');
  });
});

describe('countsToBackgroundColor', () => {
  it('returns undefined for zero counts', () => {
    expect(countsToBackgroundColor(BASE_COUNTS)).toBeUndefined();
  });

  it('returns low severity color (blue) when only low present', () => {
    expect(countsToBackgroundColor({ low: 1, mid: 0, high: 0 })).toBe(
      '#1d4ed8',
    );
  });

  it('returns mid severity color (amber) when only mid present', () => {
    expect(countsToBackgroundColor({ low: 0, mid: 1, high: 0 })).toBe(
      '#b45309',
    );
  });

  it('returns high severity color (red) when only high present', () => {
    expect(countsToBackgroundColor({ low: 0, mid: 0, high: 1 })).toBe(
      '#b91c1c',
    );
  });

  it('prioritizes highest severity when multiple present', () => {
    expect(countsToBackgroundColor({ low: 5, mid: 0, high: 0 })).toBe(
      '#1d4ed8',
    );
    expect(countsToBackgroundColor({ low: 5, mid: 2, high: 0 })).toBe(
      '#b45309',
    );
    expect(countsToBackgroundColor({ low: 5, mid: 2, high: 1 })).toBe(
      '#b91c1c',
    );
  });

  it('ignores zero-count severities when determining color', () => {
    expect(countsToBackgroundColor({ low: 0, mid: 1, high: 0 })).toBe(
      '#b45309',
    );
    expect(countsToBackgroundColor({ low: 0, mid: 0, high: 2 })).toBe(
      '#b91c1c',
    );
  });
});

describe('SEVERITY_ORDER', () => {
  it('orders severities from low to high', () => {
    expect(SEVERITY_ORDER).toEqual(['low', 'mid', 'high']);
  });
});