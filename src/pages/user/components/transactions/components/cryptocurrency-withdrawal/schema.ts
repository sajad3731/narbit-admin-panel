import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { CryptoWithdrawStatusType } from '@/api/generated/api';

import { getSchemaUtils } from '@/components/hook-form';

/**
 * Status is the only filter the crypto withdrawals endpoint takes — it has no
 * search, network or date-range parameter — so it is the only field here. The
 * field is named after the query parameter because `useTableSearchParams` sends
 * filter fields under their own names.
 */
export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    status_type: schemaUtils.enum(CryptoWithdrawStatusType),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  status_type: '' as any,
};
