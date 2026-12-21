# CLAUDE.md (Root)

This file provides repository-wide guidance to Claude Code (claude.ai/code). Subdirectory-specific guidance lives in `extension/CLAUDE.md` and `website/CLAUDE.md`.

## Repository overview

Hate Highlighter is two separate projects sharing one source of truth:

- `extension/` — WXT browser extension (Chrome MV3, Firefox MV2) that highlights dictionary terms on webpages via mark.js.
- `website/` — React + Vite SPA serving the dictionary, search, and per-term detail pages at https://hate-highlighter.snailhat.com.
- `dictionary/words.json` at the repo root — the canonical term list, copied into both projects by `extension/scripts/sync-dictionary.ts` on every dev/build/zip run. Editing terms here is the only change needed; validate via `bun run sync:dictionary` (run from `extension/`).

## Vision

A central dictionary of hate speech with descriptions and links to sources, consumed by:
- a browser extension that highlights hate speech on webpages and shows per-term info in a popup when hovering over a highlighted term,
- a website where the dictionary is browsable per term, with a working search function.

## Current state vs the vision

**Dictionary** ✅ Central source of truth exists. Each entry is `{ terms: string[], severity: "low" | "mid" | "high", uuid?: string }` (alias terms grouped together, one uuid per entry). `sync-dictionary.ts` validates schema + duplicates, then copies to `extension/public/words.json` and `website/public/words.json`. Never edit those two copies directly.

**Extension** ✅ Highlighting works: content script fetches `words.json`, marks terms most-severe-first so longer high-severity phrases win over contained lower-severity terms, writes per-severity counts to storage, updates the tab badge, and the popup renders low/mid/high counts. ❌ No per-term information yet — hovering over a highlighted term does not surface its description or source link (the vision's "provide information about it in a popup").

**Website** ✅ Dictionary page renders the full list as a table (Word, Severity) with a working client-side search filter. ✅ Per-term detail pages exist (one route per entry uuid). ❌ No description/source per term (tracked in #7); the search is keyword-filtering only, not fuzzy.

These gaps are tracked for future work: extending the entry schema with `description`/`source_url`, adding per-term info to the extension popup, and adding per-term pages + working search to the website.

## Commands

The package manager is `bun` (lockfile committed). The extension `package.json` lives in `extension/`, so run extension commands from that directory:

- `bun install` — install dependencies (CI uses `bun install --frozen-lockfile`).
- `bun run sync:dictionary` — validate and sync the dictionary to both projects.

## CI

`.github/workflows/release-extension.yml`: on push to `main`, runs `bun install --frozen-lockfile`, `bun run lint`, `bun run compile`, `bun test`, then release-please. `.github/workflows/publish-website.yml`: on push to `main`, builds the React site with `bun run build` and deploys `dist/` to GitHub Pages.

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
