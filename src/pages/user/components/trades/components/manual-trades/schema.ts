import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { ManualTradeStatusType } from '@/api/generated/api';

import { getSchemaUtils } from '@/components/hook-form';

/**
 * The manual trades filters that still mean something inside one user's page:
 * the statuses and the created-at range — the phone search is the user itself.
 * Every field is named after its query parameter, since `useTableSearchParams`
 * sends filter fields under their own names.
 */
export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      status_types: z.array(schemaUtils.enum(ManualTradeStatusType)).nullable(),
    })
    .extend(schemaUtils.dateRange('created_at_from', 'created_at_to'))
    .superRefine(schemaUtils.dateRangeRefine('created_at_from', 'created_at_to'));
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  status_types: null,
  created_at_from: null,
  created_at_to: null,
};
