# CLAUDE.md (Extension)

This file provides guidance to Claude Code when working with code in the `extension/` directory.

## Repository overview

Hate Highlighter extension (WXT browser extension, Chrome MV3, Firefox MV2) that highlights dictionary terms on webpages via mark.js.

## Commands

All commands below run inside `extension/`. The package manager is `bun` (lockfile committed).

- `bun install` — install dependencies (CI uses `bun install --frozen-lockfile`).
- `bun run dev` — dev build with watch; starts `wxt`, syncs the dictionary first.
- `bun run dev:firefox` — dev build targeting Firefox.
- `bun run build` — production build into `.output/chrome-mv3` (after dictionary sync).
- `bun run build:firefox` — production build into `.output/firefox-mv2`.
- `bun run zip` / `bun run zip:firefox` — create extension zips for release.
- `bun run publish` — submit Firefox zips to addons.mozilla.org (needs `FIREFOX_*` env vars; runs only on GitHub releases via `publish.yml`).
- `bun run compile` — `tsc --noEmit` typecheck.
- `bun run lint` — `eslint .`.
- `bun test` — run all unit tests with bun test (happy-dom).
- `bun test entrypoints/...` — positional args work: `bun test tests/content.test.ts` runs a single file; `bun test -r <name regex>` runs matching tests.

## Architecture

**Extension** (`extension/`):

- `wxt.config.ts` — manifest config; `words.json` is a web-accessible resource, `storage` permission, Firefox gecko id `hate-highlighter@snailhat.com`.
- `entrypoints/content.ts` — content script (`<all_urls>`, `document_idle`). Fetches `words.json`, highlights matches with `mark.js` via `markBySeverity`, writes per-severity counts to browser storage, then sends `UPDATE_BADGE` to the background script.
- `entrypoints/popup/main.ts` + `index.html` — popup reads severity counts from storage via `utils/severity.ts` (`getSeverityCounts`) and renders low/mid/high counts.
- `entrypoints/background.ts` — updates the browser action badge from `UPDATE_BADGE` messages.
- `utils/dictionary.ts` — `markBySeverity` marks severities in order `['high', 'mid', 'low']` so a longer high-severity phrase wins over a contained lower-severity term; already-marked text is excluded to prevent double-counting. `SEVERITY_CLASS` maps severity to CSS classes in `entrypoints/style.css`.
- `utils/severity.ts` — `Severity` type, count aggregation, storage read/write.
- `tests/` — `content.test.ts` (marking logic + `words.json` validation), `badge.test.ts`, `popup.test.ts`; `setup-dom.ts` provides happy-dom globals for mark.js.

## Dictionary

The canonical term list is at `dictionary/words.json` at the repo root. Editing terms here is the only change needed; `scripts/sync-dictionary.ts` validates schema and duplicates, then copies to `extension/public/words.json` and `website/data/dictionary.json`. Never edit those two copies directly.

## Commit messages

When writing commit messages, follow the [semantic versioning / conventional commits](https://conventionalcommits.org/) format:

```
<type>(<scope>): <subject>
```

Valid `type` values: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`.

The `scope` should describe the extension area affected (e.g. `content`, `popup`, `background`, `dictionary`, `utils`).

Commit messages **must** end with:

```
Co-Authored-By: Claude Code <noreply@anthropic.com>
```

Ensure changes pass `bun run compile` (`tsc --noEmit`) and `bun run lint` before committing.