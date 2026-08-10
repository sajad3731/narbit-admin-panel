import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { LegalIdentityStatusType } from '@/api/generated/api';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      search: optionalField(schemaUtils.string()).nullable(),
      status_types: z.array(schemaUtils.enum(LegalIdentityStatusType)).nullable(),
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
