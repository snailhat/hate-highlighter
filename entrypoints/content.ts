import Mark from 'mark.js';

export default defineContentScript({
  matches: ['<all_urls>'],
  runAt: 'document_idle',
  async main() {
    const url = browser.runtime.getURL('words.json');
    const words = await (await fetch(url)).json();
    const instance = new Mark(document.body);
    instance.mark(words);
  },
});
