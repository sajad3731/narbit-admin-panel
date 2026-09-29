import type { TradeSideType } from '@/api/generated/api';
import type { GuardedTab } from '@/hooks/use-guarded-tabs';

import { PERM } from '@/auth/permissions.generated';

/**
 * The «معاملات» tab of the user page: the user's OTC trades split by side, and
 * the manual trades an admin has recorded for them. The two sides read one
 * endpoint and the manual trades another, so each tab names its own.
 */

/** The selection lives in the URL next to the user page's `?tab=`. */
export const TRADES_PARAM = 'trades';

/** Every trades key — the user page drops them when it leaves the tab. */
export const TRADES_PARAM_KEYS = [TRADES_PARAM] as const;

export const TRADES_TAB = {
  BUY: 'BUY',
  SELL: 'SELL',
  MANUAL: 'MANUAL',
} as const satisfies Record<string, TradeSideType | 'MANUAL'>;

export type TradesTab = (typeof TRADES_TAB)[keyof typeof TRADES_TAB];

export const TRADES_TABS = [
  { value: TRADES_TAB.BUY, label: 'trade-sides.BUY', perm: PERM.otcSearchOtcTrades },
  { value: TRADES_TAB.SELL, label: 'trade-sides.SELL', perm: PERM.otcSearchOtcTrades },
  { value: TRADES_TAB.MANUAL, label: 'otc-trades', perm: PERM.reportSearchManualTrades },
] as const satisfies readonly GuardedTab[];

/** The user page offers the tab while any one of its panels is readable. */
export const TRADES_PERMS = [PERM.otcSearchOtcTrades, PERM.reportSearchManualTrades];
