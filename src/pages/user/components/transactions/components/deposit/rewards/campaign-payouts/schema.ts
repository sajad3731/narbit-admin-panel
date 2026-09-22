import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { ParticipatorType } from '@/api/generated/api';

import { getSchemaUtils } from '@/components/hook-form';

// ----------------------------------------------------------------------

/**
 * What the user's campaign payouts can be narrowed by: which leg of the campaign
 * event paid out, and when it happened. Every field is named after its query
 * parameter, since `useTableSearchParams` sends filter fields under their own
 * names.
 */
export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      participator_types: z.array(schemaUtils.enum(ParticipatorType)).optional(),
    })
    .extend(schemaUtils.dateRange('created_at_from', 'created_at_to'))
    .superRefine(schemaUtils.dateRangeRefine('created_at_from', 'created_at_to'));
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  participator_types: [],
  created_at_from: null,
  created_at_to: null,
};
