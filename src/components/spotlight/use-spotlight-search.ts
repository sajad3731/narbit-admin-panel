import type { KeyboardEvent } from 'react';
import type { SpotlightOption } from './utils';

import { useRef, useMemo, useState, useEffect, useCallback } from 'react';

import { useRouter } from '@/routes/hooks';

import { applyFilter } from './utils';
import { useSpotlightItems } from './use-spotlight-items';

// ----------------------------------------------------------------------
// Search state shared by every surface that renders the spotlight index — the
// ⌘K dialog and the home page. Owns the query, the keyboard highlight and the
// navigation, so the two stay in sync by construction.

type UseSpotlightSearchOptions = {
  /** Ran right before navigating — the dialog closes itself here. */
  onNavigate?: () => void;
};

export function useSpotlightSearch<ListElement extends HTMLElement = HTMLElement>({
  onNavigate,
}: UseSpotlightSearchOptions = {}) {
  const router = useRouter();

  const [query, setQuery] = useState('');
  const [highlighted, setHighlighted] = useState(0);

  /** Scroll viewport holding the rows; rows are found by their `data-spotlight-index`. */
  const listRef = useRef<ListElement>(null);

  const items = useSpotlightItems();

  const dataFiltered = useMemo(() => applyFilter({ inputData: items, query }), [items, query]);

  const notFound = !dataFiltered.length;

  const reset = useCallback(() => {
    setQuery('');
    setHighlighted(0);
  }, []);

  const onSelect = useCallback(
    (path: string) => {
      onNavigate?.();
      // `router.push` wraps `useNavigate`. The whole string is forwarded as-is,
      // so an entry pointing at `/some-path?tab=specific-tab` keeps its query.
      router.push(path);
    },
    [onNavigate, router]
  );

  // A new query re-orders the list, so the highlight goes back to the top.
  useEffect(() => {
    setHighlighted(0);
  }, [query]);

  // Keep the keyboard-highlighted row inside the scroll viewport.
  useEffect(() => {
    const node = listRef.current?.querySelector(`[data-spotlight-index="${highlighted}"]`);
    node?.scrollIntoView({ block: 'nearest' });
  }, [highlighted]);

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (!dataFiltered.length) return;

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setHighlighted((prev) => (prev + 1) % dataFiltered.length);
      }

      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setHighlighted((prev) => (prev - 1 + dataFiltered.length) % dataFiltered.length);
      }

      if (event.key === 'Enter') {
        event.preventDefault();
        const item: SpotlightOption | undefined = dataFiltered[highlighted];

        if (item) onSelect(item.path);
      }
    },
    [dataFiltered, highlighted, onSelect]
  );

  return {
    items,
    query,
    setQuery,
    reset,
    dataFiltered,
    notFound,
    highlighted,
    setHighlighted,
    listRef,
    onSelect,
    onKeyDown,
  };
}
