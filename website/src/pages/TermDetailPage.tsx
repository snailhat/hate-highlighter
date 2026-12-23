import { Link } from 'react-router-dom';
import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { loadDictionary } from '../data';
import { findEntryByUuid } from '../types';
import { SeverityBadge } from '../components/SeverityBadge';
import { Box, Card, CardContent, Chip, Typography } from '@mui/material';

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
    <Box>
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>Term not found</Typography>
          <Typography variant="body1">{error}</Typography>
          <Link to="/dictionary">Back to dictionary</Link>
        </CardContent>
      </Card>
    </Box>
  );

  if (!entry) return (
    <Box>
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>Loading…</Typography>
        </CardContent>
      </Card>
    </Box>
  );

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', mb: 1 }}>
          <Typography variant="h4" noWrap>{entry.terms[0]}</Typography>
          <SeverityBadge severity={entry.severity} />
        </Box>

        {entry.terms.length > 1 && (
          <Typography variant="body2" color="text.secondary">
            Also known as: {entry.terms.slice(1).join(', ')}
          </Typography>
        )}

        {entry.tags && entry.tags.length > 0 && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2 }}>
            {entry.tags.map((tag) => (
              <Chip key={tag} label={tag} size="small" variant="outlined" />
            ))}
          </Box>
        )}
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Description</Typography>
          <Typography variant="body1">{entry.description}</Typography>
        </CardContent>
      </Card>

      {entry.sources && entry.sources.length > 0 && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>Further reading</Typography>
            <Box component="ul" sx={{ listStyle: 'disc', pl: 3, mt: 1 }}>
              {entry.sources.map((source) => (
                <Box component="li" key={source} sx={{ mb: 0.5 }}>
                  <a
                    href={source}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ textDecoration: 'underline' }}
                    onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
                  >
                    {source}
                  </a>
                </Box>
              ))}
            </Box>
          </CardContent>
        </Card>
      )}

      <Typography variant="body2" color="text.secondary" sx={{ display: 'block', mt: 3 }}>
        <Link to="/dictionary" style={{ textDecoration: 'underline' }}>← Back to dictionary</Link>
      </Typography>
    </Box>
  );
}
