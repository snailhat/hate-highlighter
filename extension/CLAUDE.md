# CLAUDE.md (Extension)

This file provides guidance to Claude Code when working with code in the `extension/` directory.

## Repository overview

Hate Highlighter extension (WXT browser extension, Chrome MV3, Firefox MV2) that highlights dictionary terms on webpages via mark.js.

## Vision

A browser extension that highlights hate speech on webpages and shows per-term info in a popup when hovering over a highlighted term — description, source link, and severity context.

## Current state vs the vision

**Dictionary sync** ✅ `dictionary/words.json` at the repo root is the canonical source. `sync-dictionary.ts` validates schema + duplicates, then copies it to `extension/public/words.json` and `website/data/dictionary.json`. Never edit those two copies directly.

**Highlighting** ✅ Content script fetches `words.json` and uses mark.js to highlight matches with most-severe-first ordering so longer high-severity phrases win over contained lower-severity terms; already-marked text is excluded to prevent double-counting. ✅ Entry-level severity counts are written to browser storage.

**Popup** ✅ Aggregates low/mid/high counts and renders them. ❌ Hovering over a highlighted term does nothing — there's no way to see the term's description or source link (the vision's per-term info popup on hover).

**Badge** ✅ Updates the tab badge based on highest severity present. ❌ No per-term info in badge (by design).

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

CI validates TypeScript (`bun run compile`) and code style (`bun run lint`) — ensure your changes pass both before committing.

## Architecture

- `wxt.config.ts` — manifest config; `words.json` is a web-accessible resource, `storage` permission, Firefox gecko id `hate-highlighter@snailhat.com`.
- `entrypoints/content.ts` — content script (`<all_urls>`, `document_idle`). Fetches `words.json`, highlights matches with `mark.js` via `markBySeverity`, writes per-severity counts to browser storage, then sends `UPDATE_BADGE` to the background script. ⚠️ Currently only wraps terms in `<mark>`; no hover interaction, no term-level data passed out yet — future work to add hover-triggered per-term popup.
- `entrypoints/popup/main.ts` + `index.html` — popup reads severity counts from storage via `utils/severity.ts` (`getSeverityCounts`) and renders low/mid/high counts. ⚠️ Currently a counts-only UI; not where hover info lives (hover popup is handled by the content script on the page).
- `entrypoints/background.ts` — updates the browser action badge from `UPDATE_BADGE` messages.
- `utils/dictionary.ts` — `markBySeverity` marks severities in order `['high', 'mid', 'low']` so a longer high-severity phrase wins over a contained lower-severity term; already-marked text is excluded to prevent double-counting. `SEVERITY_CLASS` maps severity to CSS classes in `entrypoints/style.css`.
- `utils/severity.ts` — `Severity` type, count aggregation, storage read/write.
- `tests/` — `content.test.ts` (marking logic + `words.json` validation), `badge.test.ts`, `popup.test.ts`; `setup-dom.ts` provides happy-dom globals for mark.js.

## Commit messages

Commit messages follow the conventional commits format described in the root `CLAUDE.md`. For this area, the scope should describe the extension part affected, e.g. `content`, `popup`, `background`, `utils`, `tests`.