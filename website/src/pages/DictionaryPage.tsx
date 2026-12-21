import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SeverityBadge } from '../components/SeverityBadge';
import type { DictionaryRow } from '../types';

export interface DictionaryPageProps {
  rows: DictionaryRow[];
}

export function DictionaryPage({ rows }: DictionaryPageProps) {
  const [query, setQuery] = useState('');

  const filtered = rows.filter(
    (row) =>
      row.term.toLowerCase().includes(query.toLowerCase()) ||
      row.uuid.includes(query.toLowerCase()),
  );

  return (
    <div className="page">
      <header className="page-header">
        <h1>Dictionary</h1>
        <p className="subtitle">
          All {rows.length} tracked terms, grouped by severity. Use the search box to filter.
        </p>
      </header>

      <div className="toolbar">
        <input
          className="search-input"
          type="text"
          placeholder="Search terms…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <p className="result-count">
          {filtered.length} of {rows.length} terms
        </p>
      </div>

      <table className="dictionary-table">
        <thead>
          <tr>
            <th>Term</th>
            <th>Severity</th>
            <th>Details</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((row) => (
            <tr key={`${row.uuid}-${row.term}`}>
              <td className="term-cell">{row.term}</td>
              <td>
                <SeverityBadge severity={row.severity} />
              </td>
              <td>
                <Link to={`/term/${row.uuid}`}>View</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {filtered.length === 0 && (
        <div className="empty">No terms match your search.</div>
      )}
    </div>
  );
}
