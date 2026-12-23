import { useEffect, useRef, useState } from 'react';
import { Box, Button } from '@mui/material';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Typography from '@mui/material/Typography';

export interface TagFilterProps {
  /** Every tag known to the dictionary, sorted. */
  tags: string[];
  /** Tags currently selected by the user. */
  selected: ReadonlySet<string>;
  /** Fired when the user toggles a tag's checkbox. */
  onToggle: (tag: string) => void;
  /** Fired when the user clears all selections. */
  onClear: () => void;
}

/**
 * Dropdown multi-select tag filter.
 *
 * Replaces the row of toggle buttons with a single dropdown: clicking the
 * trigger opens a panel of checkboxes where multiple tags can be chosen at
 * once (OR semantics handled by the parent). Clicking outside closes it.
 */
export function TagFilter({
  tags,
  selected,
  onToggle,
  onClear,
}: TagFilterProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close the dropdown when clicking anywhere outside of it.
  useEffect(() => {
    if (!open) return;
    const handleClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  return (
    <Box
      ref={containerRef}
      sx={{ display: 'inline-block', position: 'relative' }}
    >
      <Button
        variant="outlined"
        size="small"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        sx={{ whiteSpace: 'nowrap' }}
      >
        Filter by tag
        {selected.size > 0 && (
          <Typography
            sx={{ ml: 1, fontSize: '0.75rem', fontWeight: 500 }}
          >
            {selected.size} selected
          </Typography>
        )}
      </Button>
      {open && (
        <Box
          sx={{
            position: 'absolute',
            zIndex: 50,
            mt: '1.5rem',
            width: 224,
            p: 1,
            border: 1,
            borderColor: 'divider',
            borderRadius: 2,
            bgcolor: 'background.paper',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.2)',
          }}
          role="group"
          aria-label="Filter by tag"
        >
          {tags.map((tag) => {
            const active = selected.has(tag);
            return (
              <FormControlLabel
                key={tag}
                label={tag}
                control={
                  <Checkbox
                    checked={active}
                    onChange={() => onToggle(tag)}
                  />
                }
              />
            );
          })}
          {selected.size > 0 && (
            <Button
              variant="text"
              size="small"
              onClick={onClear}
              sx={{ mx: 'auto', mt: 1, fontSize: '0.75rem' }}
            >
              Clear
            </Button>
          )}
        </Box>
      )}
    </Box>
  );
}