import { Link } from 'react-router-dom';
import { Card, CardContent, CardTitle } from '../components/ui/card';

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
            <CardContent>
              <CardTitle>Install the extension</CardTitle>
              <p className="mt-2 text-sm text-muted-foreground">
                Hate Highlighter highlights hate speech on any webpage you visit and
                shows per-term severity counts in its popup.
              </p>
              <div className="mt-4 space-y-2">
                {MARKETPLACES.map((m) => (
                  <a
                    key={m.name}
                    href={m.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 text-xs font-medium rounded-md border border-input bg-secondary text-secondary-foreground hover:bg-secondary/80 px-3 py-1.5"
                  >
                    {m.name}
                  </a>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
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