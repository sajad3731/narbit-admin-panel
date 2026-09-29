import type { UseTableReturn } from '@/components/table';

import { useState } from 'react';

// ─────────────────────────────────────────────────────────────────────────────

/**
 * Sends a table back to its first page whenever the query it pages through
 * changes — a new search string, a different filter.
 *
 * A page number only means something for the result set it was picked on. Left
 * alone, page 5 of the old list asks the API for page 5 of a new, usually much
 * shorter one, and the table reads "no data" although matches exist.
 *
 * The reset runs during render (React's "adjust state when a prop changes"
 * pattern), so the query never fires for the new filters on the stale page.
 * That needs `table` to come from `useTable` in the same component, which is how
 * every table page is built.
 *
 * `query` is compared by value (JSON), so a fresh array, object or Date holding
 * the same filters is not a change.
 *
 * @example
 * useResetPageOnChange(table, [debouncedSearch, status, from, to]);
 */
export function useResetPageOnChange(
  table: Pick<UseTableReturn, 'onResetPage'> | undefined,
  query: readonly unknown[]
) {
  const signature = JSON.stringify(query);
  const [pagedSignature, setPagedSignature] = useState(signature);

  if (signature !== pagedSignature) {
    setPagedSignature(signature);
    table?.onResetPage();
  }
}
