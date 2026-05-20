import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

import { DepositType, FiatDepositStatusType } from 'src/api/generated/api';

import { optionalField, getSchemaUtils } from 'src/components/hook-form';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    search: z.string().min(3, t('min-3-chars')).optional(),
    status: optionalField(schemaUtils.enum(FiatDepositStatusType)).optional(),
    bank: z.string().optional(),
    type: optionalField(schemaUtils.enum(DepositType)).optional(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  search: '',
  status: '' as any,
  bank: '',
  type: 'ACCOUNT_TO_ACCOUNT',
};
