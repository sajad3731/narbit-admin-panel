import type { Permission } from '@/auth/permissions.generated';
import type { GuardedTab } from '@/hooks/use-guarded-tabs';

import { PERM } from '@/auth/permissions.generated';

/**
 * The «تراکنش‌ها» tab is two levels deep: the direction, then the instrument —
 * or, for internal transfers, which kind of credit is being listed. Every
 * level is spelled out here so the panels never re-declare their own labels.
 *
 * Each level also names the endpoint it reads, so a role sees exactly the parts
 * of the tree it may fetch. The levels are declared innermost first: a level
 * that fetches nothing of its own takes the permissions of the one below it.
 */

/** Every endpoint reachable through a level — its parent needs one of them. */
const permsOf = (entries: readonly GuardedTab[]): Permission[] =>
  entries.flatMap((entry) => entry.anyOf ?? (entry.perm ? [entry.perm] : []));

// ----------------------------------------------------------------------

export const DEPOSIT_SEGMENTS = [
  { value: 'TOMAN', label: 'toman-deposit', perm: PERM.fiatSearchFiatDeposits },
  {
    value: 'CRYPTOCURRENCY',
    label: 'cryptocurrency-deposit',
    perm: PERM.cryptoSearchDeposits,
  },
] as const satisfies readonly GuardedTab[];

export type DepositSegment = (typeof DEPOSIT_SEGMENTS)[number]['value'];

export const INTERNAL_TRANSFER = [
  { value: 'ALL', label: 'all', perm: PERM.ledgerSearchInternalTransfers },
  {
    value: 'GIFT_CODES',
    label: 'transactions.gift-codes',
    perm: PERM.marketingSearchUserGiftCodePayouts,
  },
  {
    value: 'CAMPAIGN_PAYOUTS',
    label: 'transactions.campaign-payouts',
    // No permission: the panel is still the design's empty table and calls no
    // endpoint — campaign payouts cannot yet be read by user. Guard it with that
    // endpoint's permission once the backend offers one.
  },
] as const satisfies readonly GuardedTab[];

export type InternalTransferTab = (typeof INTERNAL_TRANSFER)[number]['value'];

// ----------------------------------------------------------------------

export const WITHDRAWAL_SEGMENTS = [
  { value: 'TOMAN', label: 'toman-withdrawal', perm: PERM.fiatSearchFiatWithdrawals },
  {
    value: 'CRYPTOCURRENCY',
    label: 'cryptocurrency-withdrawal',
    perm: PERM.cryptoSearchWithdraws,
  },
] as const satisfies readonly GuardedTab[];

export type WithdrawalSegment = (typeof WITHDRAWAL_SEGMENTS)[number]['value'];

// ----------------------------------------------------------------------

export const TRANSACTION_DIRECTIONS = [
  { value: 'DEPOSIT', label: 'transactions.deposit', anyOf: permsOf(DEPOSIT_SEGMENTS) },
  { value: 'WITHDRAWAL', label: 'transactions.withdrawal', anyOf: permsOf(WITHDRAWAL_SEGMENTS) },
  {
    value: 'INTERNAL_TRANSFER',
    label: 'transactions.internal-transfer',
    anyOf: permsOf(INTERNAL_TRANSFER),
  },
] as const satisfies readonly GuardedTab[];

export type TransactionDirection = (typeof TRANSACTION_DIRECTIONS)[number]['value'];

/** What the «تراکنش‌ها» tab as a whole can reach — the user page guards it with this. */
export const TRANSACTIONS_PERMS = permsOf(TRANSACTION_DIRECTIONS);
