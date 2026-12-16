import Mark from 'mark.js';
import { markBySeverity, type DictionaryEntry } from '@/utils/dictionary';
import { setSeverityCounts } from '@/utils/severity';
import './style.css';

export default defineContentScript({
  matches: ['<all_urls>'],
  runAt: 'document_idle',
  async main() {
    try {
      const url = browser.runtime.getURL('/words.json');
      const response = await fetch(url);
      const entries = (await response.json()) as DictionaryEntry[];

      const counts = await markBySeverity(new Mark(document.body), entries);
      await setSeverityCounts(counts);

      // Notify background to update the badge for this tab
      try {
        await browser.runtime.sendMessage({ type: 'UPDATE_BADGE', counts });
      } catch {
        // Background may not be ready (e.g. during tests); ignore.
      }
    } catch (error) {
      console.error('Failed to initialize content script:', error);
    }
  },
});
