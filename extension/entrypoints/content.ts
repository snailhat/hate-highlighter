import Mark from 'mark.js';
import {
  markBySeverity,
  filterEntriesByToggles,
  type DictionaryEntry,
} from '@/utils/dictionary';
import { getSeverityToggles, setSeverityCounts } from '@/utils/severity';
import { buildTermLookup, createTooltip, attachTermHoverListeners } from '@/utils/tooltip';
import './style.css';

export default defineContentScript({
  matches: ['<all_urls>'],
  runAt: 'document_idle',
  async main() {
    try {
      console.log('[HateHighlighter] content script main() started');
      const url = browser.runtime.getURL('/words.json');
      console.log('[HateHighlighter] fetching words.json from:', url);
      const response = await fetch(url);
      const entries = (await response.json()) as DictionaryEntry[];
      console.log('[HateHighlighter] loaded', entries.length, 'entries');

      const toggles = await getSeverityToggles();
      const enabledEntries = filterEntriesByToggles(entries, toggles);

      const counts = await markBySeverity(
        new Mark(document.body),
        enabledEntries
      );
      await setSeverityCounts(counts);
      console.log('[HateHighlighter] marked counts:', counts);

      // Build a lookup of term -> dictionary entry for hover tooltips.
      const lookup = buildTermLookup(entries);
      console.log('[HateHighlighter] built lookup with', lookup.size, 'term mappings');
      const tooltip = createTooltip();

      // Attach hover listeners to all marked terms.
      attachTermHoverListeners(lookup, tooltip);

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
