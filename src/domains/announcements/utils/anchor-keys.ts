// Alert anchor keys the user panel ships (its `lib/announcements/anchor-keys.ts`,
// `ALERT_ANCHOR`). The user panel owns the list; this copy only feeds the
// suggestions in the anchor field, so a key missing here can still be typed.
// Keep it in step when the user panel adds a key — keys are never renamed.

export const KNOWN_ANCHOR_KEYS = [
  'page-top',
  'dashboard-summary',
  'dashboard-quick-actions',
  'dashboard-markets',
  'kyc-status',
  'wallet-balance-card',
  'wallet-assets-table',
  'deposit-form',
  'withdraw-form',
  'markets-table',
  'history-list',
  'profile-content',
] as const;
