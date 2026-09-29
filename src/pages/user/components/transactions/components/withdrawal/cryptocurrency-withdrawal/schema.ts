import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { CryptoWithdrawStatusType, CurrencyType } from '@/api/generated/api';

import { getSchemaUtils } from '@/components/hook-form';

/**
 * Currency and status are the only two things the crypto withdrawals endpoint
 * narrows by — it has no search, network or date-range parameter. Both fields
 * are named after the query parameters, since `useTableSearchParams` sends
 * filter fields under their own names.
 */
export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    currency_types: z.array(schemaUtils.enum(CurrencyType)).optional(),
    status_types: z.array(schemaUtils.enum(CryptoWithdrawStatusType)).optional(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  currency_types: [],
  status_types: [],
};
