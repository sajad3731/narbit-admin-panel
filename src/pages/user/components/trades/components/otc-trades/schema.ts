import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { CurrencyType, OTCTradeStatusType, StrategyType } from '@/api/generated/api';
import { getSchemaUtils, optionalField } from '@/components/hook-form';

/**
 * Filter form of the user's OTC trades. The side is not a filter — it is the
 * tab the panel sits under. `paidCurrency` / `receivedCurrency` are UI-side
 * names; the domain mapper resolves them to the API's base/quote pair using it.
 */
export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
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
  status: null,
  strategy: null,
  receivedCurrency: null,
  paidCurrency: null,
  from: null,
  to: null,
};
