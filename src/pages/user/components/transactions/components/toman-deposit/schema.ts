import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { DepositType, FiatDepositStatusType } from '@/api/generated/api';

import { getSchemaUtils } from '@/components/hook-form';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      type: schemaUtils.enum(DepositType),
      status: schemaUtils.enum(FiatDepositStatusType),
    })
    .extend(schemaUtils.dateRange('from', 'to'))
    .superRefine(schemaUtils.dateRangeRefine('from', 'to'));
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  type: '' as any,
  status: '' as any,
  from: null,
  to: null,
};
