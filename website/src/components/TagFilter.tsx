import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Button } from './ui/button';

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
    return () =>
      document.removeEventListener('mousedown', handleClick);
  }, [open]);

  return (
    <div ref={containerRef} className="inline-block">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="whitespace-nowrap"
      >
        Filter by tag
        {selected.size > 0 && (
          <span className="ml-2 text-xs font-medium">
            {selected.size} selected
          </span>
        )}
        <ChevronDown className="ml-1 h-3.5 w-3.5 shrink-0" />
      </Button>
      {open && (
        <div
          className="absolute z-50 mt-1.5 w-56 rounded-md border border-input bg-popover p-1 shadow-lg"
          role="group"
          aria-label="Filter by tag"
        >
          {tags.map((tag) => {
            const active = selected.has(tag);
            return (
              <label
                key={tag}
                className="flex items-center gap-2 px-2 py-1.5 text-sm cursor-pointer rounded-sm hover:bg-accent"
              >
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() => onToggle(tag)}
                  aria-checked={active}
                  className="shrink-0"
                />
                {tag}
              </label>
            );
          })}
          {selected.size > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClear}
              className="mx-auto mt-2 text-xs whitespace-nowrap"
            >
              Clear
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
