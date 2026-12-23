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
// The React website serves the dictionary from public/words.json.
const WEBSITE_PUBLIC_DEST = resolve(SCRIPT_DIR, '../../website/public/words.json');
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
  const { terms, severity, description, sources, tags } = entry as {
    terms?: unknown;
    severity?: unknown;
    description?: unknown;
    sources?: unknown;
    tags?: unknown;
  };
  if (!Array.isArray(terms) || terms.length === 0) {
    fail(`entry ${index} has a missing or empty "terms"`);
  }
  for (const term of terms) {
    if (typeof term !== 'string' || term.trim() === '') {
      fail(`entry ${index} has an empty term in "terms"`);
    }
    if (seen.has(term)) fail(`duplicate term "${term}"`);
    seen.add(term);
  }
  if (typeof severity !== 'string' || !VALID_SEVERITIES.has(severity)) {
    fail(`entry ${index} ("${terms[0]}") has an invalid "severity": ${String(severity)}`);
  }
  if (description !== undefined && (typeof description !== 'string' || description.trim() === '')) {
    fail(`entry ${index} ("${terms[0]}") has an invalid "description": expected a non-empty string`);
  }
  if (sources !== undefined) {
    if (!Array.isArray(sources) || sources.length === 0) {
      fail(`entry ${index} ("${terms[0]}") has an invalid "sources": expected a non-empty array of strings`);
    }
    for (const source of sources) {
      if (typeof source !== 'string' || source.trim() === '') {
        fail(`entry ${index} ("${terms[0]}") has an invalid "sources" entry: expected a non-empty string`);
      }
    }
  }
  if (tags !== undefined && (typeof tags !== 'object' || !Array.isArray(tags))) {
    fail(`entry ${index} ("${terms[0]}") has an invalid "tags": expected an array of strings`);
  }
  if (tags !== undefined) {
    for (const tag of tags) {
      if (typeof tag !== 'string' || tag.trim() === '') {
        fail(`entry ${index} ("${terms[0]}") has an invalid "tags": expected an array of non-empty strings`);
      }
    }
  }
}

copyFileSync(SOURCE, EXTENSION_DEST);
// Also copy to the React website's public folder, so /words.json is served
// as a static asset at gh-pages deployment time.
copyFileSync(SOURCE, WEBSITE_PUBLIC_DEST);
console.log(
  `sync-dictionary: copied ${parsed.length} entries (${seen.size} terms) to extension/public/words.json and website/public/words.json`,
);
