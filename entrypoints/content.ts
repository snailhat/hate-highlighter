import Mark from 'mark.js';

export default defineContentScript({
  matches: ['<all_urls>'],
  runAt: 'document_idle',
  async main() {
    const url = browser.runtime.getURL('words.json');
    const words = await (await fetch(url)).json();
    const instance = new Mark(document.body);
    instance.mark(words,
      {
        exclude: ['script', 'style'],     // skip these elements
        separateWordSearch: false,        // treat each array item as a whole phrase, not split into individual words
        accuracy: 'partially',            // include partial-word matches because they are often included in usernames and other identifiers
      }
    );
  },
});
