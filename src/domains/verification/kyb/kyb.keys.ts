// ----------------------------------------------------------------------------- //
// Centralized React Query keys for the KYB (legal identity) domain.
//
// Every KYB query lives under the single `['kyb']` root so a mutation can either
// refresh one slice or the whole namespace:
//
//   - list      → the requests table            (`['kyb', 'list', params]`)
//   - detail    → a single legal identity        (`['kyb', 'detail', id]`)
//   - documents → a legal identity's documents   (`['kyb', 'documents', id]`)
//
// `list`, `detail` and `documents` are siblings (not nested), so invalidating
// one never cascades into the others — uploading a document refreshes only the
// documents dialog, while a status change refreshes the detail + table.
// ----------------------------------------------------------------------------- //

export const kybKeys = {
  /** Root key — prefix-matches every KYB query. Use sparingly. */
  all: ['kyb'] as const,

  /** Prefix that matches every requests-table query, regardless of params. */
  lists: () => ['kyb', 'list'] as const,

  /** The requests-table query for a given params object. */
  list: (params?: unknown) => ['kyb', 'list', params] as const,

  /** A single legal identity's detail (request dialog header). */
  detail: (id?: string | null) => ['kyb', 'detail', id] as const,

  /** A single legal identity's uploaded documents. */
  documents: (id?: string | null) => ['kyb', 'documents', id] as const,
};
