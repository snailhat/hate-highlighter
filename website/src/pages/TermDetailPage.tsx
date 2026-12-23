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

  return (
    <div className="page">
      <header className="page-header">
        <div className="flex items-center gap-4 flex-wrap">
          <h1>{entry.terms[0]}</h1>
          <SeverityBadge severity={entry.severity} />
        </div>

        {/* Aliases as sub-heading for multi-term entries; remove the old "Tracked terms" card */}
        {entry.terms.length > 1 && (
          <p className="text-sm text-muted-foreground mt-1">
            Also known as: {entry.terms.slice(1).join(', ')}
          </p>
        )}

        {/* Tags under the heading; remove the old Tags card */}
        {entry.tags && entry.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {entry.tags.map((tag) => (
              <Badge key={tag} variant="outline" className="text-xs border-input">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </header>

      {/* Description card with more padding */}
      <Card className="mt-6">
        <CardContent className="p-8 space-y-3">
          <CardTitle>Description</CardTitle>
          <p className="text-sm">{entry.description}</p>
        </CardContent>
      </Card>

      {entry.sources && entry.sources.length > 0 && (
        <Card className="mt-6">
          <CardContent className="p-8 space-y-2">
            <CardTitle>Further reading</CardTitle>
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