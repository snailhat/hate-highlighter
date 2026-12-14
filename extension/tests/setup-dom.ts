import { Window } from 'happy-dom';

/**
 * Install a happy-dom window/document and the globals DOM-dependent
 * modules (mark.js, the popup) expect onto globalThis.
 *
 * Uses Object.assign because happy-dom's Window/Document types are not
 * structurally compatible with lib.dom's — assigning them to the typed
 * globals directly is a type error. Call this before dynamically
 * importing any module that touches `document` at load time.
 */
export function setupDom(): Window {
  const window = new Window();
  Object.assign(globalThis, {
    window,
    document: window.document,
    NodeFilter: window.NodeFilter,
    NodeList: window.NodeList,
    navigator: window.navigator,
  });
  return window;
}
