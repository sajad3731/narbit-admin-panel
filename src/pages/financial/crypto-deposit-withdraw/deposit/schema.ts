import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { CryptoDepositStatusType, CurrencyType } from '@/api/generated/api';

import { getSchemaUtils } from '@/components/hook-form';

/**
 * The endpoint filters on status and on a single user, nothing else — so the
 * search box takes a user UUID and the only other field is the status. Both are
 * named after the query parameters, since `useTableSearchParams` sends filter
 * fields under their own names.
 */
export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    currency_types: z.array(schemaUtils.enum(CurrencyType)).optional(),
    status_types: z.array(schemaUtils.enum(CryptoDepositStatusType)).optional(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  status_types: [],
  currency_types: [],
};
