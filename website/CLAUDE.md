# CLAUDE.md (Website)

This file provides guidance to Claude Code when working with code in the `website/` directory.

## Repository overview

Hate Highlighter companion website — a React + Vite SPA that serves the dictionary, search, and per-term detail pages at https://hate-highlighter.snailhat.com, deployed to GitHub Pages.

## Tech stack

- **Framework**: React 19 with `react-router-dom` for client-side routing
- **Build tool**: Vite 6 (bundles to `dist/`, deployed to `gh-pages` via GitHub Actions)
- **Package manager**: `bun` (lockfile committed)
- **Data**: `public/words.json`, synced from `dictionary/words.json` at the repo root by `extension/scripts/sync-dictionary.ts`

## Commands (run inside `website/`)

- `bun install` — install dependencies (CI uses `bun install --frozen-lockfile`).
- `bun run dev` — start the Vite dev server.
- `bun run build` — build the static site into `dist/`.
- `bun run preview` — preview the production build locally.
- `bun run typecheck` — run `tsc --noEmit`.

## Architecture

- `src/main.tsx` — React entrypoint, renders `<App />`.
- `src/App.tsx` — `react-router-dom` routes: `/` (Home), `/dictionary` (table + search), `/term/:uuid` (per-term detail).
- `src/pages/HomePage.tsx` — hero + marketplace links (Firefox Add-on, Chrome Extension).
- `src/pages/DictionaryPage.tsx` — table of all terms with severity coloring, client-side search filter.
- `src/pages/TermDetailPage.tsx` — detail page for a single term (looked up by uuid from `/words.json`).
- `src/components/SeverityBadge.tsx` — colored severity pill.
- `src/components/Navbar.tsx` — top navigation with marketplace links.
- `src/data.ts` — fetches `/words.json` (the site's JSON endpoint).
- `src/types.ts` — `Severity`, `DictionaryEntry`, helper `flattenDictionary`, `findEntryByUuid`.
- `public/words.json` — static dictionary endpoint (`/words.json`), synced from `dictionary/words.json`.
- `public/CNAME` — custom domain (`hate-highlighter.snailhat.com`).
- `public/404.html` — SPA fallback so GitHub Pages serves `index.html` for deep links.

## Deployment

Pushing to `main` triggers `.github/workflows/publish-website.yml`:
1. `bun install --frozen-lockfile`
2. `bun run build` (Vite → `dist/`)
3. Upload `dist/` as GitHub Pages artifact, then deploy to `github-pages` environment.

## Commit messages

Commit messages follow the conventional commits format described in the root `CLAUDE.md`. For this area, the scope should describe the website part affected, e.g. `website`, `vite`, `data`.
