import type { DictionaryEntry } from './types';

/** Load the dictionary JSON from the site's own `/words.json` endpoint. */
export async function loadDictionary(): Promise<readonly DictionaryEntry[]> {
  const res = await fetch('/words.json', { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Failed to load dictionary: ${res.status} ${res.statusText}`);
  }
  const data = await res.json();
  if (!Array.isArray(data)) {
    throw new Error('Dictionary endpoint did not return a JSON array');
  }
  return data as readonly DictionaryEntry[];
}
