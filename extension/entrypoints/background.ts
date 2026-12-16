import { defineBackground } from '#imports';
import { countsToBadgeText, countsToBackgroundColor } from '@/utils/badge';
import type { SeverityCounts } from '@/utils/severity';

export default defineBackground(() => {
  /**
   * Content scripts report their per-tab match counts via
   * `browser.runtime.sendMessage`. The message's sender carries the tab id,
   * so we can set the badge for exactly that tab — no `tabs` permission
   * required.
   */
  browser.runtime.onMessage.addListener((message, sender) => {
    if (message.type !== 'UPDATE_BADGE' || !message.counts) return;

    const counts = message.counts as SeverityCounts;
    const tabId = sender.tab?.id;
    if (tabId === undefined) return;

    const text = countsToBadgeText(counts);
    browser.action.setBadgeText({ tabId, text });

    const color = countsToBackgroundColor(counts);
    if (color) browser.action.setBadgeBackgroundColor({ tabId, color });
  });
});
