import { Link } from 'react-router-dom';

const MARKETPLACES = [
  {
    name: 'Firefox Add-on',
    url: 'https://addons.mozilla.org/en-GB/firefox/addon/hate-highlighter/',
  },
  {
    name: 'Chrome Extension',
    url: 'https://chrome.google.com/webstore', // populated once published
  },
] as const;

export function HomePage() {
  return (
    <div className="page home">
      <header className="hero">
        <h1>Hate Highlighter</h1>
        <p className="hero-sub">
          Identify and understand hateful speech on the internet — a browser
          extension plus a browsable dictionary of tracked terms.
        </p>
      </header>

      <section className="marketplace">
        <h2>Install the extension</h2>
        <p>
          Hate Highlighter highlights hate speech on any webpage you visit and
          shows per-term severity counts in its popup.
        </p>
        <div className="marketplace-links">
          {MARKETPLACES.map((m) => (
            <a
              key={m.name}
              href={m.url}
              target="_blank"
              rel="noopener noreferrer"
              className="marketplace-button"
            >
              {m.name}
            </a>
          ))}
        </div>
      </section>

      <section className="dictionary-link">
        <h2>Browse the dictionary</h2>
        <p>
          Explore all tracked terms, search by keyword, and open a detail page
          for each entry.
        </p>
        <Link to="/dictionary" className="button">Open Dictionary</Link>
      </section>
    </div>
  );
}
