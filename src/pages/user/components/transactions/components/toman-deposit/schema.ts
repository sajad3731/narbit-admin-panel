import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

import { DepositType, FiatDepositStatusType } from 'src/api/generated/api';

import { getSchemaUtils } from 'src/components/hook-form';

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
