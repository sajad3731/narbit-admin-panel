// ----------------------------------------------------------------------------- //
// Centralized React Query keys for the notification-configs domain.
//
// All notification queries share the `['notifications', ...]` root so a single
// prefix can blow everything away — but that is exactly the over-invalidation we
// want to avoid. These helpers let read hooks and mutation hooks agree on the
// exact same keys, so invalidation can target just the slice that changed:
//
//   - list   → the searchable table  (`['notifications', params]`)
//   - config → a single parent config (`['notifications', 'notification', id]`)
//   - channel→ a single channel detail (`['notifications', <channel>, id]`)
//
// The channel discriminators double as the set used by `isNotificationListQuery`
// to tell list queries apart from detail queries (whose 2nd key is a string).
// ----------------------------------------------------------------------------- //

export type NotificationChannelKey =
  'sms' | 'email' | 'appPush' | 'webPush' | 'mattermost' | 'telegram';

/** Every non-list query is discriminated by one of these strings at index 1. */
const DETAIL_DISCRIMINATORS = [
  'notification',
  'sms',
  'email',
  'appPush',
  'webPush',
  'mattermost',
  'telegram',
] as const;

export const notificationKeys = {
  /** Root key — prefix-matches every notification query. Use sparingly. */
  all: ['notifications'] as const,

  /** The searchable table query for a given params object. */
  list: (params?: unknown) => ['notifications', params] as const,

  /** A single parent notification config detail. */
  config: (id?: string | null) => ['notifications', 'notification', id] as const,

  /** A single channel (sms / email / appPush / webPush / mattermost / telegram) detail. */
  channel: (channel: NotificationChannelKey, id?: string | null) =>
    ['notifications', channel, id] as const,
};

/**
 * Predicate that matches ONLY the search-list queries — i.e. notification
 * queries whose second key segment is the params object rather than one of the
 * detail discriminators. Use with `invalidateQueries({ predicate })` to refresh
 * the table without touching any cached channel/config detail.
 */
export const isNotificationListQuery = (queryKey: readonly unknown[]) =>
  queryKey[0] === 'notifications' &&
  !DETAIL_DISCRIMINATORS.includes(queryKey[1] as (typeof DETAIL_DISCRIMINATORS)[number]);
