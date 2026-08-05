function findWords(words: string[], root = document.body) {
  // Build one regex that matches any word in the list
  const pattern = words.join('|'); // e.g. "apple|banana|cherry"
  const regex = new RegExp(pattern, 'gi');

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      return regex.test(node.textContent)
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_REJECT;
    },
  });

  const matches = [];
  let node;
  while ((node = walker.nextNode())) {
    matches.push(node);
  }

  for (const textNode of matches) {
    const text = textNode.textContent;
    regex.lastIndex = 0;

    const fragment = document.createDocumentFragment();
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(text))) {
      if (match.index > lastIndex) {
        fragment.appendChild(
          document.createTextNode(text.slice(lastIndex, match.index))
        );
      }
      const mark = document.createElement('mark');
      mark.textContent = match[0];
      fragment.appendChild(mark);

      lastIndex = match.index + match[0].length;
    }

    fragment.appendChild(document.createTextNode(text.slice(lastIndex)));
    textNode.parentNode.replaceChild(fragment, textNode);
  }
}

export default defineContentScript({
  matches: ['<all_urls>'],
  runAt: 'document_idle',
  async main() {
    const url = browser.runtime.getURL('words.json');
    const words = await (await fetch(url)).json();
    const results = findWords(words);
    console.log(results);
  },
});
