# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository overview

Hate Highlighter is two separate projects sharing one source of truth:

- `extension/` — WXT browser extension (Chrome MV3, Firefox MV2) that highlights dictionary terms on webpages via mark.js.
- `website/` — Hugo static site (PaperMod theme) serving the dictionary and search pages at https://hate-highlighter.sanilhat.com.
- `dictionary/words.json` at the repo root — the canonical term list (86 entries, `{ terms: string[], severity, uuid }`, alias groups combined), copied into both projects by `extension/scripts/sync-dictionary.ts` on every dev/build/zip run. Editing terms here is the only change needed; validate via `bun run sync:dictionary`.

## Commands

All commands below run inside `extension/` unless noted. The package manager is `bun` (lockfile committed).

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

Website commands (run inside `website/`):

- `hugo server` — local dev server (requires Hugo installed).
- `hugo` — build the static site into `public/`.

The dictionary itself: `dictionary/words.json` entries are `{ "word": string, "severity": "low" | "mid" | "high" }`. Editing terms here is the only change needed; `scripts/sync-dictionary.ts` validates schema and duplicates, then copies to `extension/public/words.json` and `website/data/dictionary.json`. Never edit those two copies directly.

## Architecture

**Extension** (`extension/`):
- `wxt.config.ts` — manifest config; `words.json` is a web-accessible resource, `storage` permission, Firefox gecko id `hate-highlighter@snailhat.com`.
- `entrypoints/content.ts` — content script (`<all_urls>`, `document_idle`). Fetches `words.json`, highlights matches with `mark.js` via `markBySeverity`, writes per-severity counts to browser storage, then sends `UPDATE_BADGE` to the background script.
- `entrypoints/popup/main.ts` + `index.html` — popup reads severity counts from storage via `utils/severity.ts` (`getSeverityCounts`) and renders low/mid/high counts.
- `entrypoints/background.ts` — updates the browser action badge from `UPDATE_BADGE` messages.
- `utils/dictionary.ts` — `markBySeverity` marks severities in order `['high', 'mid', 'low']` so a longer high-severity phrase wins over a contained lower-severity term; already-marked text is excluded to prevent double-counting. `SEVERITY_CLASS` maps severity to CSS classes in `entrypoints/style.css`.
- `utils/severity.ts` — `Severity` type, count aggregation, storage read/write.
- `tests/` — `content.test.ts` (marking logic + `words.json` validation), `badge.test.ts`, `popup.test.ts`; `setup-dom.ts` provides happy-dom globals for mark.js.

**Website** (`website/`):
- Hugo + PaperMod theme (submodule). `hugo.yaml` has profile mode enabled with Firefox/Chrome buttons and social icons.
- `content/dictionary.md` and `content/search.md` — dictionary and search pages.
- `layouts/dictionary/single.html` — renders `{{ .Site.Data.dictionary }}` as a table (Word, Severity).
- `data/dictionary.json` — synced copy of `dictionary/words.json`; do not edit directly.

## CI

`.github/workflows/test-release.yml`: on push to `main`, runs `bun install --frozen-lockfile`, `bun run lint`, `bun run compile`, `bun test`, then release-please. `publish.yml`: on GitHub release publication, builds Chrome + Firefox zips and submits to Firefox Add-ons.

## Commit messages

When writing commit messages, follow the [semantic versioning / conventional commits](https://conventionalcommits.org/) format:

```
<type>(<scope>): <subject>
```

Valid `type` values:
- `feat` — new feature
- `fix` — bug fix
- `docs` — documentation changes
- `style` — formatting, missing semi-colons, etc. (no side effect)
- `refactor` — refactoring production code
- `test` — adding missing tests or correcting existing tests
- `chore` — maintenance tasks, build tool changes, package manager config

The `scope` is optional but should describe the area of the codebase affected (e.g. `extension`, `website`, `dictionary`, `tests`).

Commit messages **must** end with the following attribution line (as specified in the system reminder):

```
Co-Authored-By: Claude Code <noreply@anthropic.com>
```

The `bun run compile` (`tsc --noEmit`) step in CI will validate TypeScript, and `bun run lint` validates code style — ensure your changes pass both before committing.
