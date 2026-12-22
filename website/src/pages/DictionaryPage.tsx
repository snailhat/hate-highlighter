import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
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
        <div className="flex flex-col gap-2">
          <h1>Dictionary</h1>
          <p className="subtitle">
            All {rows.length} tracked terms. Use the search box to filter.
          </p>
        </div>
      </header>

      <div className="toolbar">
        <Label htmlFor="search-input">Search</Label>
        <Input
          id="search-input"
          placeholder="Search terms…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 min-w-0"
        />
        <p className="result-count">
          {filtered.length} of {rows.length} terms
        </p>
      </div>

      {filtered.length > 0 ? (
        <div className="table-wrapper">
          <Table>
            <TableCaption>Dictionary terms</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead className="w-1/2">Term</TableHead>
                <TableHead className="w-1/6">Severity</TableHead>
                <TableHead className="w-1/6">Tags</TableHead>
                <TableHead className="w-1/3">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((row) => (
                <TableRow key={`${row.uuid}-${row.term}`}>
                  <TableCell className="font-medium">{row.term}</TableCell>
                  <TableCell>
                    <SeverityBadge severity={row.severity} />
                  </TableCell>
                  <TableCell>
                    {row.tags.map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs border-input mr-1 mb-1">
                        {tag}
                      </Badge>
                    ))}
                  </TableCell>
                  <TableCell>
                    <Link to={`/term/${row.uuid}`}>View</Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="empty-state">
          <p>No terms match your search.</p>
        </div>
      )}
    </div>
  );
}