import { paths } from '@/routes/paths';

/**
 * The tabs of the user details page, spelled out here rather than inline in the
 * page, because the selected one lives in the URL (`?tab=…`): the values are
 * part of the address now, so everything that links *into* a tab names it from
 * this map instead of retyping the string.
 */
export const USER_TAB = {
  GENERAL_INFO: 'GENERAL_INFO',
  TRADES: 'TRADES',
  TRANSACTIONS: 'TRANSACTIONS',
  WALLET: 'WALLET',
  REFERRALS: 'REFERRALS',
  BANK_ACCOUNTS: 'BANK_ACCOUNTS',
  GIFT_CARD_ORDERS: 'GIFT_CARD_ORDERS',
  ACTIVITIES: 'ACTIVITIES',
} as const;

export type UserTab = (typeof USER_TAB)[keyof typeof USER_TAB];

/** Where the page opens when the URL names no tab — guarded like any other. */
export const DEFAULT_USER_TAB: UserTab = USER_TAB.GENERAL_INFO;

// ----------------------------------------------------------------------

/**
 * Deep link to one tab of one user — the way in from outside the page.
 *
 * @example
 * router.push(userTabHref(user.id, USER_TAB.WALLET));
 */
export const userTabHref = (id: string, tab: UserTab): string =>
  `${paths.users.root}/${id}?tab=${tab}`;
