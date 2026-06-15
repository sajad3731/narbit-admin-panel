// ----------------------------------------------------------------------------- //
// Centralized React Query keys for the user domain.
//
// User-scoped data used to be split across two disjoint roots — `['users', ...]`
// (detail + list) and `['user', ...]` (kyc) — which never match each other under
// React Query's prefix-based invalidation. That made it impossible to refresh
// "the user" with a single call and forced mutations to fire broad
// `['user']` + `['users']` sledgehammers (which also wiped unrelated caches).
//
// These helpers put every user query under the single `['users']` root and let
// read hooks and mutation hooks agree on the exact same keys, so invalidation
// can target just the slice that actually changed:
//
//   - list   → the searchable table     (`['users', 'list', params]`)
//   - detail → a single user record      (`['users', 'detail', id]`)
//   - kyc    → a single user's KYC data   (`['users', 'kyc', id]`)
//
// `list`, `detail` and `kyc` are siblings (not nested), so invalidating one
// never cascades into another — e.g. a status change can refresh the detail and
// list without needlessly refetching the KYC documents.
// ----------------------------------------------------------------------------- //

export const userKeys = {
  /** Root key — prefix-matches every user query. Use sparingly. */
  all: ['users'] as const,

  /** Prefix that matches every searchable-table query, regardless of params. */
  lists: () => ['users', 'list'] as const,

  /** The searchable table query for a given params object. */
  list: (params?: unknown) => ['users', 'list', params] as const,

  /** A single user record (header + general info). */
  detail: (id?: string | null) => ['users', 'detail', id] as const,

  /** A single user's KYC documents + assessment. */
  kyc: (id?: string | null) => ['users', 'kyc', id] as const,

  /**
   * A single user's ledger-accounts table. `params` is part of the key so each
   * page / sort gets its own cache entry and refetches when it changes.
   */
  accounts: (id?: string | null, params?: unknown) => ['users', 'accounts', id, params] as const,
};
