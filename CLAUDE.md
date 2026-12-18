# CLAUDE.md (Root)

This file provides repository-wide guidance to Claude Code (claude.ai/code). Subdirectory-specific guidance lives in `extension/CLAUDE.md` and `website/CLAUDE.md`.

## Repository overview

Hate Highlighter is two separate projects sharing one source of truth:

- `extension/` — WXT browser extension (Chrome MV3, Firefox MV2) that highlights dictionary terms on webpages via mark.js.
- `website/` — Hugo static site (PaperMod theme) serving the dictionary and search pages at https://hate-highlighter.sanilhat.com.
- `dictionary/words.json` at the repo root — the canonical term list (86 entries, `{ terms: string[], severity, uuid }`, alias groups combined), copied into both projects by `extension/scripts/sync-dictionary.ts` on every dev/build/zip run. Editing terms here is the only change needed; validate via `bun run sync:dictionary`.

## Commands

The package manager is `bun` (lockfile committed).

- `bun install` — install dependencies (CI uses `bun install --frozen-lockfile`).
- `bun run sync:dictionary` — validate and sync dictionary to both projects.

### Extension commands (run inside `extension/`)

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

### Website commands (run inside `website/`)

- `hugo server` — local dev server (requires Hugo installed).
- `hugo` — build the static site into `public/`.

The dictionary itself: `dictionary/words.json` entries are `{ "word": string, "severity": "low" | "mid" | "high" }`. Editing terms here is the only change needed; `scripts/sync-dictionary.ts` validates schema and duplicates, then copies to `extension/public/words.json` and `website/data/dictionary.json`. Never edit those two copies directly.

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