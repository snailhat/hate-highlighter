import { Link } from 'react-router-dom';

const MARKETPLACES = [
  {
    name: 'Firefox Add-on',
    url: 'https://addons.mozilla.org/en-GB/firefox/addon/hate-highlighter/',
  },
  {
    name: 'Chrome Extension',
    url: 'https://chrome.google.com/webstore', // placeholder; populate when published
  },
] as const;

export interface NavbarProps {}

export function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="logo">
          Hate Highlighter
        </Link>
        <div className="nav-links">
          <Link to="/dictionary">Dictionary</Link>
          <Link to="/">Home</Link>
        </div>
        <div className="marketplace-links">
          {MARKETPLACES.map((m) => (
            <a key={m.name} href={m.url} target="_blank" rel="noopener noreferrer" className="marketplace-link">
              {m.name}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
