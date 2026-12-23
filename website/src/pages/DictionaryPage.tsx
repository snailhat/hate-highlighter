import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TextField,
  Typography,
  Box,
  Table,
  TableContainer,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Chip,
} from '@mui/material';
import { SeverityBadge } from '../components/SeverityBadge';
import { TagFilter } from '../components/TagFilter';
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
    <Box>
      <Typography variant="h4" gutterBottom>
        Dictionary
      </Typography>
      <Typography variant="body1" color="text.secondary" gutterBottom>
        All {rows.length} tracked terms. Use the search box or tag filters below.
      </Typography>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <TextField
          id="search-input"
          placeholder="Search terms…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          sx={{ flex: 1, minWidth: 0 }}
        />
        <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
          {filtered.length} of {rows.length} terms
        </Typography>
      </Box>

      {allTags.length > 0 && (
        <TagFilter
          tags={allTags}
          selected={selectedTags}
          onToggle={toggleTag}
          onClear={clearTags}
        />
      )}

      {filtered.length > 0 ? (
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Term</TableCell>
                <TableCell>Severity</TableCell>
                <TableCell>Tags</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((row) => (
                <TableRow
                  key={`${row.uuid}-${row.term}`}
                  onClick={() => navigate(`/term/${row.uuid}`)}
                  sx={{ cursor: 'pointer' }}
                >
                  <TableCell>{row.term}</TableCell>
                  <TableCell>
                    <SeverityBadge severity={row.severity} />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {row.tags.map((tag) => (
                        <Chip key={tag} label={tag} size="small" variant="outlined" />
                      ))}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <Typography variant="body1" color="text.secondary" sx={{ py: 4 }}>
          No terms match your search.
        </Typography>
      )}
    </Box>
  );
}
