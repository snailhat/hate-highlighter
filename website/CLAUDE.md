# CLAUDE.md (Website)

This file provides guidance to Claude Code when working with code in the `website/` directory.

## Repository overview

Hugo static site (PaperMod theme) serving the dictionary and search pages at https://hate-highlighter.sanilhat.com.

## Commands

Run inside `website/`:

- `hugo server` — local dev server (requires Hugo installed).
- `hugo` — build the static site into `public/`.

## Architecture

- `hugo.yaml` has profile mode enabled with Firefox/Chrome buttons and social icons.
- `content/dictionary.md` and `content/search.md` — dictionary and search pages.
- `layouts/dictionary/single.html` — renders `{{ .Site.Data.dictionary }}` as a table (Word, Severity).
- `data/dictionary.json` — synced copy of the canonical `dictionary/words.json` at the repo root; do not edit directly.

## Commit messages

Commit messages follow the conventional commits format described in the root `CLAUDE.md`. For this area, the scope should describe the website part affected, e.g. `layouts`, `content`, `data`, `i18n`.