---
name: git-commit
description: Commit staged changes following the repo's conventional-commits format with the required attribution line. Use when the user wants to commit work on this repo.
---

# Commit changes in conventional-commits format

Follow the format defined in the root `CLAUDE.md` (repository root) for all commits on this repo.

## Commit message format

```
<type>(<scope>): <subject>

Co-Authored-By: Claude Code <noreply@anthropic.com>
```

The `<type>` must be one of:

- `feat` — new feature
- `fix` — bug fix
- `docs` — documentation changes
- `style` — formatting, missing semi-colons, etc. (no side effect)
- `refactor` — refactoring production code
- `test` — adding missing tests or correcting existing tests
- `chore` — maintenance tasks, build tool changes, package manager config

The `<scope>` is optional but should describe the area affected (e.g. `extension`, `website`, `dictionary`, `tests`, `content`, `popup`, `background`, `utils`, `layouts`, `data`, `i18n`).

The **attribution line is mandatory** — every commit message must end with:

```
Co-Authored-By: Claude Code <noreply@anthropic.com>
```

## Steps

1. **Review what's staged.** Run `git status` and `git diff --cached` to confirm only intended changes are staged.
2. **Write the commit message.** Use `<type>(<scope>): <subject>`, a blank line, then the attribution line. Keep the subject concise and imperative-mood ("Add hover popup", not "Added hover popup").
3. **Commit.** Run `git commit -m "..."` with the full message including the attribution line, or use `git commit` for the interactive editor.
4. **Confirm.** Run `git log --oneline -1` to verify the commit landed on the current branch.

## Example

```
feat(extension): show per-term info popup on hover over highlighted term

Add hover handling to the content script that reads a highlighted mark's
term/severity from data attributes and renders a floating popup with the
term's description and source link from the synced dictionary.

Co-Authored-By: Claude Code <noreply@anthropic.com>
```

## Rules

- Never omit the attribution line — CI and repo convention require it.
- Do not commit files likely to contain secrets (`.env`, credentials, `.claude/settings.local.json`). If asked to, warn the user instead.
- Keep scopes consistent with the area being changed; prefer the existing scope names where one fits.
- **Note**: The root CLAUDE.md says "If on the default branch, branch first" — but per user instruction, this skill commits directly to the current branch (including `main` if that's where you are).