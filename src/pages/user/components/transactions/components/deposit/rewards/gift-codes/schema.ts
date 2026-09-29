import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { CampaignPayoutStatusType } from '@/api/generated/api';

import { getSchemaUtils } from '@/components/hook-form';

/**
 * Status is the only thing the user's gift-code payouts endpoint narrows by —
 * it has no currency, code or date-range parameter. The field is named after
 * the query parameter, since `useTableSearchParams` sends filter fields under
 * their own names.
 */
export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    status_types: z.array(schemaUtils.enum(CampaignPayoutStatusType)).optional(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  status_types: [],
};
