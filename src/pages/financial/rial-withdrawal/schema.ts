import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

import { FiatWithdrawStatusType } from 'src/api/generated/api';

import { optionalField, getSchemaUtils } from 'src/components/hook-form';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    search: z.string().min(3, t('min-3-chars')).optional(),
    status: optionalField(schemaUtils.enum(FiatWithdrawStatusType)).optional(),
    bank: z.string().optional(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  search: '',
  status: '' as any,
  bank: '',
};
