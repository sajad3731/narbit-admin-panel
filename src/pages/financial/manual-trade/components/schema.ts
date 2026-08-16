import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { ManualTradeStatusType } from '@/api/generated/api';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

/**
 * The filters the endpoint knows: a phone search (ILIKE), the statuses, and the
 * created-at range. Every field is named after its query parameter, since
 * `useTableSearchParams` sends filter fields under their own names.
 */
export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      search: optionalField(schemaUtils.string()).nullable(),
      status_types: z.array(schemaUtils.enum(ManualTradeStatusType)).nullable(),
    })
    .extend(schemaUtils.dateRange('created_at_from', 'created_at_to'))
    .superRefine(schemaUtils.dateRangeRefine('created_at_from', 'created_at_to'));
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  search: '',
  status_types: null,
  created_at_from: null,
  created_at_to: null,
};
