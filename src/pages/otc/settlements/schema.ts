import type {
  CurrencyType,
  StrategyType,
  TradeSideType,
  OTCTradeStatusType,
} from 'src/api/generated/api';

import * as z from 'zod';

export const TRADE_STATUS_VALUES = [
  'INITIAL',
  'SENT',
  'AWAITING_FULFILLMENT',
  'COMPLETED',
  'INCOMPLETE',
] as const satisfies readonly OTCTradeStatusType[];

export const settlementsFiltersSchema = z.object({
  from: z.union([z.string(), z.date()]).nullable().optional(),
  to: z.union([z.string(), z.date()]).nullable().optional(),
  sideType: z.enum(['', 'BUY', 'SELL'] as const).optional(),
  strategyType: z.enum(['', 'CROSS', 'TRIANGLE'] as const).optional(),
  statusTypes: z.array(z.enum(TRADE_STATUS_VALUES)).optional(),
  isParent: z.boolean().optional(),
  userUuid: z.string().nullable().optional(),
  baseCurrency: z.string().nullable().optional(),
  quoteCurrency: z.string().nullable().optional(),
});

export type SettlementsFiltersValues = {
  from: string | Date | null;
  to: string | Date | null;
  sideType: '' | TradeSideType;
  strategyType: '' | StrategyType;
  statusTypes: OTCTradeStatusType[];
  isParent: boolean;
  userUuid: string;
  baseCurrency: '' | CurrencyType;
  quoteCurrency: '' | CurrencyType;
};

const dayMs = 24 * 60 * 60 * 1000;

export const buildDefaultSettlementsFilters = (): SettlementsFiltersValues => ({
  from: new Date(Date.now() - 7 * dayMs),
  to: new Date(),
  sideType: '',
  strategyType: '',
  // Statuses where a settlement (or a stuck state) matters.
  statusTypes: ['COMPLETED', 'INCOMPLETE', 'AWAITING_FULFILLMENT'],
  isParent: true,
  userUuid: '',
  baseCurrency: '',
  quoteCurrency: '',
});
