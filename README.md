# Hate Highlighter

**Browser extension + companion website that highlights and explains hate speech as you browse the web.**

---

## Vision

To create a toolkit that helps people identify and understand hateful speech across the internet. Combining a browser-level highlighter with a web companion for context, education, and search.

---

## Components

### Browser Extension

- **What it does**: Highlights hate speech words and phrases on any webpage, using a curated dictionary of 93 terms (slurs, dog whistles, neo-Nazi terminology).
- **How it works**: Content script fetches `words.json` and uses [mark.js](https://github.com/johndigital/mark.js) to highlight matches. A popup UI shows severity counts (low/mid/high) stored in browser storage.
- **Platforms**: Chrome (MV3) and Firefox (MV2).
- **Installation**: 
  - Chrome: `chrome://extensions/` → Developer mode → "Load unpacked" → select `./.output/chrome-mv3`
  - Firefox: `about:debugging#/runtime/this-firefox` → "Load Temporary Add-on" → select `./.output/firefox-mv2/manifest.json`
- **Development**:
  ```bash
  bun install
  bun run dev        # watch mode, dev build
  bun run build      # production build
  bun run zip        # create extension zip
  bun test           # run unit tests
  ```

### Companion Website

- **Purpose**: Dictionary of hate speech terms, search functionality, and educational context about identified phrases.
- **Tech**: React + Vite SPA, deployed at `https://hate-highlighter.snailhat.com` via GitHub Pages.
- **Pages**:
  - **Home**: hero section + marketplace install links
  - **Dictionary**: full table of tracked terms with severity coloring + client-side search
  - **Term detail**: per-entry page reached via `/term/<uuid>`
- **Configuration**: `website/package.json` + `website/vite.config.ts`; marketplace links in `website/src/pages/HomePage.tsx` and `website/src/components/Navbar.tsx`.

### Dictionary

- `dictionary/words.json` — curated list of 93 hate speech terms, phrases, and dog whistles. Each entry is `{ "word": string, "severity": "low" | "mid" | "high" }`: **high** = explicit slurs, extremist slogans/symbols, Holocaust mockery; **mid** = dog whistles and coded conspiracy references; **low** = ordinary words whose hatefulness depends on context. This is the single source of truth consumed by the browser extension content script.
- Terms include: racial slurs, neo-Nazi slogans (e.g., "1488", "88"), conspiracy tropes ("ZOG", "Space Lasers"), and coded language ("Globalists", "Cultural marxism").

---

## Repository Structure

```
/ (root)
  ├─ extension/           # WXT browser extension source
  │  ├─ entrypoints/      # content.ts, popup HTML/TS
  │  ├─ utils/            # severity storage logic
  │  ├─ tests/            # unit tests
  │  └─ wxt.config.ts     # manifest config
  ├─ website/             # React companion site
  │  ├─ src/              # React source (pages, components)
  │  ├─ public/           # static assets incl. words.json
  │  └─ vite.config.ts    # Vite build config
  ├─ dictionary/          # words.json — the hate speech term list
  └─ README.md            # ← this file
```

---

## Development Notes

- The extension and website are separate projects sharing the same dictionary data.
- Add new terms to `dictionary/words.json`; `bun run build` (from `extension/`) automatically syncs it to `extension/public/words.json` and `website/public/words.json` via `scripts/sync-dictionary.ts`, which also validates the schema.
- Website dev/build: run `bun install`, `bun run dev` / `bun run build` inside `website/`.
- Severity counts in the popup are persisted via Chrome/Firefox storage API.

---

## Links

- [Chrome Developer Dashboard](https://chrome.google.com/webstore/devconsole)
- [Mozilla Add-on](https://addons.mozilla.org/en-GB/firefox/addon/hate-highlighter/)
- [Live Site](https://hate-highlighter.sanilhat.com)
- [GitHub Repository](https://github.com/snailhat/hate-highlighter)