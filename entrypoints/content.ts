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

  return matches;
}

export default defineContentScript({
  matches: ['<all_urls>'],
  runAt: 'document_idle',
  main() {
    const words = ['abie', 'Christ-killer'];
    const results = findWords(words);
    console.log(results);
  },
});
