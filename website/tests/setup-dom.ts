import { Window } from 'happy-dom';

/**
 * Fully install a happy-dom window/document/navigator/location onto `globalThis`
 * so that DOM-dependent modules under bun test work correctly.
 *
 * happy-dom's Window constructor accepts an optional URL. We provide a basic
 * base URL so that `window.location`, `window.history`, etc. are properly wired.
 *
 * Uses Object.assign because happy-dom types are not structurally compatible
 * with lib.dom — assigning them to the typed globals directly is a type error.
 *
 * Must be called BEFORE any @testing-library/react or @testing-library/dom
 * imports/usage, and at module top level of each test file that needs DOM.
 */
export function setupDom(): Window {
  const baseUrl = new URL('http://localhost:9876/');
  const window = new Window(baseUrl);
  // Attach the window to globalThis first, then wire up DOM globals.
  Object.assign(globalThis, {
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
  });
  return window;
}
