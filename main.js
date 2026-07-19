// Loop through the dogwhistles and highlight each word in the document body
for (const [word, definition] of Object.entries(dogwhistles)) {
  // Create a regular expression to match the word, ignoring case and ensuring it is a whole word
  // The \\b in the regex ensures that the word is matched as a whole word, not as part of another word
  // The "gi" flags make the regex global and case-insensitive.
  const regex = new RegExp(`\\b${word}\\b`, "gi");

  // Replace the word in the document body with a highlighted version
  document.body.innerHTML = document.body.innerHTML.replace(
    regex,
    `<mark class="dogwhistle" title="${definition}">${word}</mark>`,
  );
}
