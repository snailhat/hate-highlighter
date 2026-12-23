import { useParams } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { loadDictionary } from '../data';
import { findEntryByUuid } from '../types';
import { SeverityBadge } from '../components/SeverityBadge';
import { Badge } from '../components/ui/badge';
import { Card, CardContent, CardTitle } from '../components/ui/card';

export function TermDetailPage() {
  const { uuid } = useParams<{ uuid: string }>();
  const [entry, setEntry] = useState<import('../types').DictionaryEntry | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!uuid) return;
    loadDictionary()
      .then((entries) => {
        const found = findEntryByUuid(entries, uuid);
        if (found) setEntry(found);
        else setError(`No term found with id "${uuid}".`);
      })
      .catch((err) => setError(err instanceof Error ? err.message : String(err)));
  }, [uuid]);

  if (error) return (
    <div className="page">
      <Card>
        <CardTitle>Term not found</CardTitle>
        <CardContent>
          <p>{error}</p>
          <Link to="/dictionary">Back to dictionary</Link>
        </CardContent>
      </Card>
    </div>
  );

  if (!entry) return (
    <div className="page">
      <Card>
        <CardTitle>Loading…</CardTitle>
      </Card>
    </div>
  );

  const severityText =
    entry.severity === 'high'
      ? 'Explicit slur, extremist slogan/symbol, or Holocaust mockery.'
      : entry.severity === 'mid'
        ? 'Dog whistle or coded conspiracy reference.'
        : 'Ordinary word whose hatefulness depends on context.';

  return (
    <div className="page">
      <header className="page-header">
        <div className="flex items-center gap-4 flex-wrap">
          <h1>{entry.terms.join(', ')}</h1>
          <SeverityBadge severity={entry.severity} />
        </div>
        <p className="text-sm text-muted-foreground">UUID: {entry.uuid}</p>
      </header>

      {entry.tags && entry.tags.length > 0 && (
        <Card className="mt-4">
          <CardTitle>Tags</CardTitle>
          <CardContent className="space-y-2">
            <div className="flex flex-wrap gap-2">
              {entry.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs border-input">
                  {tag}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardTitle>Tracked terms</CardTitle>
        <CardContent className="space-y-2">
          <ul className="list-disc pl-5 space-y-1 text-sm">
            {entry.terms.map((term) => (
              <li key={term}>{term}</li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {entry.description && (
        <Card className="mt-4">
          <CardTitle>Description</CardTitle>
          <CardContent className="space-y-2 text-sm">{entry.description}</CardContent>
        </Card>
      )}

      <Card className="mt-4">
        <CardTitle>About</CardTitle>
        <CardContent className="space-y-2">
          <p className="text-sm">
            This entry is rated{' '}
            <strong className="text-foreground">{entry.severity}</strong> severity.
            {severityText}
          </p>
          <p className="text-sm">
            View the source entry in{' '}
            <a
              href="https://github.com/snailhat/hate-highlighter/blob/main/dictionary/words.json"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline-offset-4 hover:underline"
            >
              dictionary/words.json
            </a>
            .
          </p>
        </CardContent>
      </Card>

      {entry.sources && entry.sources.length > 0 && (
        <Card className="mt-4">
          <CardTitle>Further reading</CardTitle>
          <CardContent className="space-y-2">
            <ul className="list-disc pl-5 space-y-1">
              {entry.sources.map((source) => (
                <li key={source}>
                  <a
                    href={source}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline-offset-4 hover:underline"
                  >
                    {source}
                  </a>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <p className="mt-6">
        <Link to="/dictionary" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
          &larr; Back to dictionary
        </Link>
      </p>
    </div>
  );
}