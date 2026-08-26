/**
 * The «تراکنش‌ها» tab is three levels deep: the direction, the instrument, and —
 * for the rewards segment only — which kind of credit is being listed. Every
 * level is spelled out here so the panels never re-declare their own labels.
 */

export const TRANSACTION_DIRECTIONS = [
  { value: 'DEPOSIT', label: 'transactions.deposit' },
  { value: 'WITHDRAWAL', label: 'transactions.withdrawal' },
] as const;

export type TransactionDirection = (typeof TRANSACTION_DIRECTIONS)[number]['value'];

// ----------------------------------------------------------------------

export const DEPOSIT_SEGMENTS = [
  { value: 'TOMAN', label: 'toman-deposit' },
  { value: 'CRYPTOCURRENCY', label: 'cryptocurrency-deposit' },
  { value: 'REWARDS', label: 'transactions.rewards-and-internal-transfer' },
] as const;

export type DepositSegment = (typeof DEPOSIT_SEGMENTS)[number]['value'];

// ----------------------------------------------------------------------

export const WITHDRAWAL_SEGMENTS = [
  { value: 'TOMAN', label: 'toman-withdrawal' },
  { value: 'CRYPTOCURRENCY', label: 'cryptocurrency-withdrawal' },
] as const;

export type WithdrawalSegment = (typeof WITHDRAWAL_SEGMENTS)[number]['value'];

// ----------------------------------------------------------------------

export const REWARD_TABS = [
  { value: 'INTERNAL_TRANSFER', label: 'transactions.internal-transfer' },
  { value: 'CAMPAIGN_PAYOUTS', label: 'transactions.campaign-payouts' },
  { value: 'GIFT_CODES', label: 'transactions.gift-codes' },
] as const;

export type RewardTab = (typeof REWARD_TABS)[number]['value'];
