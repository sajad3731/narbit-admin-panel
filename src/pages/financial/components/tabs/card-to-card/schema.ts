import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { FiatDepositStatusType } from '@/api/generated/api';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    search: optionalField(schemaUtils.string()).optional(),
    status: optionalField(schemaUtils.enum(FiatDepositStatusType)).optional(),
    bank: optionalField(schemaUtils.string()).optional(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  search: '',
  status: '' as any,
  bank: '',
};
