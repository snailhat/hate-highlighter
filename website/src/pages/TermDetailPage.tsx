import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { loadDictionary } from '../data';
import { findEntryByUuid } from '../types';
import { SeverityBadge } from '../components/SeverityBadge';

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
      <h1>Term not found</h1>
      <p>{error}</p>
      <p><a href="/dictionary">Back to dictionary</a></p>
    </div>
  );

  if (!entry) return (
    <div className="page">
      <h1>Loading…</h1>
    </div>
  );

  return (
    <div className="page">
      <header className="page-header">
        <h1>{entry.terms.join(', ')}</h1>
        <div className="term-meta">
          <span className="uuid">UUID: {entry.uuid}</span>
          <SeverityBadge severity={entry.severity} />
        </div>
      </header>

      <section className="term-terms">
        <h2>Tracked terms</h2>
        <ul>
          {entry.terms.map((term, i) => (
            <li key={i}>{term}</li>
          ))}
        </ul>
      </section>

      <section className="term-description">
        <h2>About</h2>
        <p>
          This entry is rated <strong>{entry.severity}</strong> severity.{' '}
          {entry.severity === 'high'
            ? 'Explicit slur, extremist slogan/symbol, or Holocaust mockery.'
            : entry.severity === 'mid'
              ? 'Dog whistle or coded conspiracy reference.'
              : 'Ordinary word whose hatefulness depends on context.'}
        </p>
        <p>
          View the source entry in{' '}
          <a href="https://github.com/snailhat/hate-highlighter/blob/main/dictionary/words.json" target="_blank" rel="noopener noreferrer">
            dictionary/words.json
          </a>
          .
        </p>
      </section>

      <p className="back-link"><a href="/dictionary">&larr; Back to dictionary</a></p>
    </div>
  );
}
