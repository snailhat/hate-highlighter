import Mark from 'mark.js';
import {
  groupWordsBySeverity,
  MARK_ORDER,
  SEVERITY_CLASS,
  type DictionaryEntry,
} from '@/utils/dictionary';
import {
  EMPTY_COUNTS,
  setSeverityCounts,
  type SeverityCounts,
} from '@/utils/severity';
import './style.css';

export default defineContentScript({
  matches: ['<all_urls>'],
  runAt: 'document_idle',
  async main() {
    try {
      const url = browser.runtime.getURL('words.json');
      const response = await fetch(url);
      const entries = (await response.json()) as DictionaryEntry[];
      const grouped = groupWordsBySeverity(entries);

      const counts: SeverityCounts = { ...EMPTY_COUNTS };
      const instance = new Mark(document.body);

      // Mark most severe first; 'mark' in exclude stops later passes from
      // re-matching (and double-counting) text already wrapped by earlier ones.
      for (const severity of MARK_ORDER) {
        const words = grouped[severity];
        if (words.length === 0) continue;
        await new Promise<void>((resolve) => {
          instance.mark(words, {
            exclude: ['script', 'style', 'mark'],
            separateWordSearch: false,
            accuracy: 'partially',
            className: SEVERITY_CLASS[severity],
            done: (totalMatches) => {
              counts[severity] = totalMatches;
              resolve();
            },
          });
        });
      }

      await setSeverityCounts(counts);
    } catch (error) {
      console.error('Failed to initialize content script:', error);
    }
  },
});
