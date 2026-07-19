for (const [word, definition] of Object.entries(dogwhistles)) {
  const regex = new RegExp(word, "gi");

  document.body.innerHTML = document.body.innerHTML.replace(
    regex,
    `<span class="dogwhistle-tooltip"><mark class="dogwhistle">${word}</mark><span class="dogwhistle-tooltiptext">${definition}</span></span>`,
  );
}
