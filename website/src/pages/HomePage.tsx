import { Link } from 'react-router-dom';
import { Card, CardContent, CardTitle } from '../components/ui/card';

const MARKETPLACES = [
  {
    name: 'Firefox Add-on',
    url: 'https://addons.mozilla.org/en-GB/firefox/addon/hate-highlighter/',
    logo: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21 12a9 9 0 0 1-9 9m9-9a9 9 0 0 0-9-9" />
        <path d="M12 3a9 9 0 0 1 9 9m0 0a9 9 0 0 1-9 9M3 12a9 9 0 0 1 9-9" />
        <path d="M12 21a9 9 0 0 1-9-9m9 9a9 9 0 0 0-9-9" />
      </svg>
    ),
  },
  {
    name: 'Chrome Extension',
    url: 'https://chrome.google.com/webstore', // populated once published
    logo: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 3c4.97 0 9 4.03 9 9s-4.03 9-9 9s-9-4.03-9-9s4.03-9 9-9zm0 2.5v11c-2.83 0-5.3-1.46-6.85-3.57l2.15-2.15C10.6 16.39 12 15.28 12 14c0-1.28-1.4-2.39-3.15-2.86L5.15 9.43C6.7 7.54 9.17 6 12 6.5z" />
      </svg>
    ),
  },
] as const;

export function HomePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="h-64 flex items-end pb-8 border-b border-border/20">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-4xl font-bold tracking-tight">Hate Highlighter</h1>
          <p className="mt-2 text-lg max-w-xl mx-auto text-muted-foreground">
            Identify and understand hateful speech on the internet — a browser
            extension plus a browsable dictionary of tracked terms.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <section className="grid gap-6 md:grid-cols-2 max-w-5xl mx-auto">
          <Card>
            <CardContent className="p-8">
              <CardTitle>Install the extension</CardTitle>
              <p className="mt-2 text-sm text-muted-foreground">
                Hate Highlighter highlights hate speech on any webpage you visit and
                shows per-term severity counts in its popup.
              </p>
              <div className="mt-4 space-y-3">
                {MARKETPLACES.map((m) => (
                  <a
                    key={m.name}
                    href={m.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-3 text-xs font-medium rounded-lg border border-input bg-secondary text-secondary-foreground hover:bg-secondary/80 px-4 py-2"
                    aria-label={m.name}
                  >
                    {m.logo}
                    <span>{m.name}</span>
                  </a>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-8">
              <CardTitle>Browse the dictionary</CardTitle>
              <p className="mt-2 text-sm text-muted-foreground">
                Explore all tracked terms, search by keyword, and open a detail page
                for each entry.
              </p>
              <Link
                to="/dictionary"
                className="mt-4 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                Open Dictionary
              </Link>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}