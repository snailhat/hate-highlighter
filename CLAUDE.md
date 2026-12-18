# CLAUDE.md (Root)

This file provides repository-wide guidance to Claude Code (claude.ai/code). Subdirectory-specific guidance lives in `extension/CLAUDE.md` and `website/CLAUDE.md`.

## Repository overview

Hate Highlighter is two separate projects sharing one source of truth:

- `extension/` — WXT browser extension (Chrome MV3, Firefox MV2) that highlights dictionary terms on webpages via mark.js.
- `website/` — Hugo static site (PaperMod theme) serving the dictionary and search pages at https://hate-highlighter.sanilhat.com.
- `dictionary/words.json` at the repo root — the canonical term list (86 entries, `{ terms: string[], severity, uuid }`, alias groups combined), copied into both projects by `extension/scripts/sync-dictionary.ts` on every dev/build/zip run. Editing terms here is the only change needed; validate via `bun run sync:dictionary`.

The dictionary itself: `dictionary/words.json` entries are `{ "word": string, "severity": "low" | "mid" | "high" }`. Editing terms here is the only change needed; `scripts/sync-dictionary.ts` validates schema and duplicates, then copies to `extension/public/words.json` and `website/data/dictionary.json`. Never edit those two copies directly.

## Commands

The package manager is `bun` (lockfile committed).

- `bun install` — install dependencies (CI uses `bun install --frozen-lockfile`).
- `bun run sync:dictionary` — validate and sync the dictionary to both projects.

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