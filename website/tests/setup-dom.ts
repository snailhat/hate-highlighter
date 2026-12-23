import { Window } from 'happy-dom';

/**
 * Fully install a happy-dom window/document/navigator/location onto `globalThis`
 * so that DOM-dependent modules under vitest work correctly.
 *
 * happy-dom's Window constructor accepts an optional URL. We provide a basic
 * base URL so that `window.location`, `window.history`, etc. are properly wired.
 *
 * Uses Object.defineProperty (configurable: true) instead of Object.assign so
 * that properties already present on globalThis (e.g. vitest's happy-dom
 * environment already exposes `navigator`, `window`, `document`, etc.) can be
 * overridden without throwing. Non-configurable properties are silently skipped.
 *
 * Must be called BEFORE any @testing-library/react or @testing-library/dom
 * imports/usage, and at module top level of each test file that needs DOM.
 */
export function setupDom(): Window {
  const baseUrl = new URL('http://localhost:9876/');
  const window = new Window(baseUrl);

  const globals: Record<string, unknown> = {
    window,
    document: window.document,
    NodeFilter: window.NodeFilter,
    NodeList: window.NodeList,
    navigator: window.navigator,
    location: window.location,
    history: window.history,
    CSS: window.CSS,
    SVGSVGElement: window.SVGSVGElement,
    XMLHttpRequest: window.XMLHttpRequest,
    fetch: window.fetch,
    localStorage: window.localStorage,
    Event: window.Event,
  };

  for (const [key, value] of Object.entries(globals)) {
    try {
      Object.defineProperty(globalThis, key, {
        value,
        configurable: true,
        writable: true,
      });
    } catch {
      // Property is non-configurable on globalThis (e.g. vitest's happy-dom
      // environment already provides it). Skip — the existing one will do.
    }
  }

  return window;
}
