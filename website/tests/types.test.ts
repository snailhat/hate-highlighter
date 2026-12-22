import { describe, it, expect } from 'bun:test';
import type { DictionaryEntry } from '../src/types';
import { findEntryByUuid, flattenDictionary } from '../src/types';

const buildEntry = (overrides: Partial<DictionaryEntry> = {}): DictionaryEntry => ({
  terms: ['term-a', 'term-b'],
  severity: 'low',
  uuid: '11111111-1111-1111-1111-111111111111',
  tags: [],
  ...overrides,
});

describe('flattenDictionary', () => {
  it('flattens entries with multiple terms into one row per term', () => {
    const entry = buildEntry({ terms: ['alpha', 'beta', 'gamma'], severity: 'high' });
    const rows = flattenDictionary([entry]);

    expect(rows).toEqual([
      { term: 'alpha', severity: 'high', uuid: entry.uuid, tags: [] },
      { term: 'beta', severity: 'high', uuid: entry.uuid, tags: [] },
      { term: 'gamma', severity: 'high', uuid: entry.uuid, tags: [] },
    ]);
  });

  it('falls back to an empty string when an entry has no uuid', () => {
    const entry = buildEntry({ terms: ['solo'], uuid: undefined });
    const rows = flattenDictionary([entry]);

    expect(rows[0].uuid).toBe('');
  });

  it('returns an empty array for an empty dictionary', () => {
    expect(flattenDictionary([])).toEqual([]);
  });
});

describe('findEntryByUuid', () => {
  const entries: DictionaryEntry[] = [
    buildEntry({ uuid: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', terms: ['one'] }),
    buildEntry({ uuid: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', terms: ['two'] }),
  ];

  it('returns the entry whose uuid matches', () => {
    expect(findEntryByUuid(entries, 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb')).toBe(
      entries[1],
    );
  });

  it('returns undefined when no entry matches', () => {
    expect(findEntryByUuid(entries, 'does-not-exist')).toBeUndefined();
  });
});
