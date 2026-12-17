/**
 * Copies the canonical dictionary (repo-root `dictionary/words.json`) into
 * the extension's `public/words.json`, validating the schema on the way.
 * Run automatically before dev/build/zip via the package.json scripts.
 */
import { copyFileSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SEVERITIES } from '../utils/dictionary';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const SOURCE = resolve(SCRIPT_DIR, '../../dictionary/words.json');
const EXTENSION_DEST = resolve(SCRIPT_DIR, '../public/words.json');
const WEBSITE_DEST = resolve(SCRIPT_DIR, '../../website/data/dictionary.json');
const VALID_SEVERITIES = new Set<string>(SEVERITIES);

function fail(message: string): never {
  throw new Error(`sync-dictionary: ${message} (in ${SOURCE})`);
}

const parsed: unknown = JSON.parse(readFileSync(SOURCE, 'utf8'));
if (!Array.isArray(parsed)) fail('expected a JSON array of entries');

const seen = new Set<string>();
for (const [index, entry] of parsed.entries()) {
  if (typeof entry !== 'object' || entry === null) {
    fail(`entry ${index} is not an object`);
  }
  const { word, severity } = entry as { word?: unknown; severity?: unknown };
  if (typeof word !== 'string' || word.trim() === '') {
    fail(`entry ${index} has a missing or empty "word"`);
  }
  if (typeof severity !== 'string' || !VALID_SEVERITIES.has(severity)) {
    fail(`entry ${index} ("${word}") has an invalid "severity": ${String(severity)}`);
  }
  if (seen.has(word)) fail(`duplicate word "${word}"`);
  seen.add(word);
}

copyFileSync(SOURCE, EXTENSION_DEST);
copyFileSync(SOURCE, WEBSITE_DEST);
console.log(`sync-dictionary: copied ${seen.size} entries to extension/public/words.json and website/data/dictionary.json`);
