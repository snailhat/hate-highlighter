import Mark from 'mark.js';
import { setSeverityCounts } from '@/utils/severity';
import './style.css';

export default defineContentScript({
  matches: ['<all_urls>'],
  runAt: 'document_idle',
  async main() {
    try {
      const url = browser.runtime.getURL('words.json');
      const response = await fetch(url);
      const words = await response.json();

      const instance = new Mark(document.body);
      instance.mark(words, {
        exclude: ['script', 'style'],
        separateWordSearch: false,
        accuracy: 'partially',
        done: (totalMatches) => {
          void setSeverityCounts({ low: 0, mid: totalMatches, high: 0 });
        },
      });
    } catch (error) {
      console.error('Failed to initialize content script:', error);
    }
  },
});
