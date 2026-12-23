import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { Button } from '../components/ui/button';
import { SeverityBadge } from '../components/SeverityBadge';
import type { DictionaryRow } from '../types';

export interface DictionaryPageProps {
  rows: DictionaryRow[];
}

export function DictionaryPage({ rows }: DictionaryPageProps) {
  const [query, setQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<Set<string>>(new Set());
  const navigate = useNavigate();

  // Extract all unique tags from rows, sorted alphabetically
  const allTags = Array.from(new Set(rows.flatMap((row) => row.tags))).sort();

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => {
      const next = new Set(prev);
      if (next.has(tag)) next.delete(tag);
      else next.add(tag);
      return next;
    });
  };

  const clearTags = () => setSelectedTags(new Set());

  // Filter rows by search query and selected tags (OR semantics: match any selected tag)
  const filtered = rows.filter((row) => {
    const matchesQuery =
      !query ||
      row.term.toLowerCase().includes(query.toLowerCase()) ||
      row.uuid.includes(query.toLowerCase());
    const matchesTags =
      selectedTags.size === 0 || row.tags.some((t) => selectedTags.has(t));
    return matchesQuery && matchesTags;
  });

  return (
    <div className="page">
      <header className="page-header">
        <div className="flex flex-col gap-2">
          <h1>Dictionary</h1>
          <p className="subtitle">
            All {rows.length} tracked terms. Use the search box or tag filters below.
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

      {allTags.length > 0 && (
        <div className="toolbar tag-filter-toolbar">
          <Label className="flex items-center gap-2">
            Filter by tag
            {selectedTags.size > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearTags}
                className="ml-2 text-xs"
              >
                Clear
              </Button>
            )}
          </Label>
          <div className="flex flex-wrap gap-1.5">
            {allTags.map((tag) => {
              const active = selectedTags.has(tag);
              return (
                <Button
                  key={tag}
                  type="button"
                  variant={active ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => toggleTag(tag)}
                  aria-pressed={active}
                  className="whitespace-nowrap"
                >
                  {tag}
                </Button>
              );
            })}
          </div>
        </div>
      )}

      {filtered.length > 0 ? (
        <div className="table-wrapper">
          <Table>
            <TableCaption>Dictionary terms</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead className="w-1/2">Term</TableHead>
                <TableHead className="w-1/6">Severity</TableHead>
                <TableHead className="w-1/6">Tags</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((row) => (
                <TableRow
                  key={`${row.uuid}-${row.term}`}
                  onClick={() => navigate(`/term/${row.uuid}`)}
                  className="cursor-pointer"
                >
                  <TableCell className="font-medium">{row.term}</TableCell>
                  <TableCell>
                    <SeverityBadge severity={row.severity} />
                  </TableCell>
                  <TableCell>
                    {row.tags.map((tag) => (
                      <Badge
                        key={tag}
                        variant="outline"
                        className="text-xs border-input mr-1 mb-1"
                      >
                        {tag}
                      </Badge>
                    ))}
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