import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { CurrencyType, OTCTradeStatusType, StrategyType, TradeSideType } from '@/api/generated/api';
import { getSchemaUtils, optionalField } from '@/components/hook-form';

/**
 * Filter form of the user trades table. `side` is driven by the toolbar tabs —
 * `null` is the «معاملات OTC» tab, which covers both sides. `paidCurrency` /
 * `receivedCurrency` are UI-side names; the domain mapper resolves them to the
 * API's base/quote pair using `side`.
 */
export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      side: optionalField(schemaUtils.enum(TradeSideType)),
      status: optionalField(schemaUtils.enum(OTCTradeStatusType)),
      strategy: optionalField(schemaUtils.enum(StrategyType)),
      receivedCurrency: optionalField(schemaUtils.enum(CurrencyType)),
      paidCurrency: optionalField(schemaUtils.enum(CurrencyType)),
    })
    .extend(schemaUtils.dateRange('from', 'to'))
    .superRefine(schemaUtils.dateRangeRefine('from', 'to'));
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  side: 'BUY',
  status: null,
  strategy: null,
  receivedCurrency: null,
  paidCurrency: null,
  from: null,
  to: null,
};
