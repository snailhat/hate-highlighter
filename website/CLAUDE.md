# CLAUDE.md (Website)

This file provides guidance to Claude Code when working with code in the `website/` directory.

## Repository overview

Hugo static site (PaperMod theme) serving the dictionary and search pages at https://hate-highlighter.sanilhat.com.

## Vision

A browsable dictionary website with per-term pages showing descriptions, severity, source links, and a working search function across all terms.

## Current state vs the vision

**Dictionary data** ✅ `data/dictionary.json` is a synced copy of `dictionary/words.json` at the repo root (do not edit directly). `sync-dictionary.ts` copies it on every dev/build/zip run from `extension/`.

**Dictionary page** ✅ Hugo template `layouts/dictionary/single.html` renders the full dictionary as a table of Word + Severity. ❌ No per-term page with full context (description, source links) — currently a flat list. The vision is a dedicated page for each term with description/source links.

**Search page** ❌ `content/search.md` has a stub using PaperMod's disabled demo search box; there is no real search index across the dictionary. The vision is a working fuzzy/semantic search across all terms. Hover info for highlighted terms on webpages is the extension's responsibility, not the website.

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