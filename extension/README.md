# Hate highlighter

This extension highlights and explains hatespeech on the internet

## Testing
```bash
bun run build        # build chrome-mv3 output
bun run build:firefox # build firefox-mv2 output
bun test             # run unit tests
```

Load the unpacked extension for manual testing:
- Chrome: open `chrome://extensions/`, enable Developer mode, click "Load unpacked", select `./.output/chrome-mv3`
- Firefox: open `about:debugging#/runtime/this-firefox`, click "Load Temporary Add-on", select `./.output/firefox-mv2/manifest.json`

Visit a page containing dictionary words (e.g. "Abie", "Kike") to verify they are highlighted yellow. Good real test pages include [dogwhistles.org](https://www.dogwhistles.org/dogwhistle-library) and [RationalWiki's Alt-right glossary](https://rationalwiki.org/wiki/Alt-right_glossary).

## Build commands
```bash
bun install
bun run zip:firefox
```

`dev`/`build`/`zip` first run `bun run sync:dictionary`, which copies the
canonical `../dictionary/words.json` (93 `{ word, severity }` entries) into
`public/words.json` and validates the schema. Edit terms there, not in `public/`.

## Links
[Chrome Developer Dashboard](https://chrome.google.com/webstore/devconsole/06beedd0-76c5-4911-9e0b-c088c184e144)
[Mozilla Add-on](https://addons.mozilla.org/en-GB/firefox/addon/hate-highlighter/)
