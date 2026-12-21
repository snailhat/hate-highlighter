import { Link } from 'react-router-dom';
import { ThemeToggle } from './theme-toggle';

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

export function Navbar() {
  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
        <Link to="/" className="text-lg font-bold tracking-tight">
          Hate Highlighter
        </Link>
        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-4 md:flex">
            <Link to="/" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Home
            </Link>
            <Link
              to="/dictionary"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Dictionary
            </Link>
          </div>
          <div className="hidden items-center gap-2 lg:flex">
            {MARKETPLACES.map((m) => (
              <a
                key={m.name}
                href={m.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                {m.name}
              </a>
            ))}
          </div>
          <ThemeToggle />
        </div>
      </div>
    </nav>
  );
}