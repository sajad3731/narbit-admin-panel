import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

import { FiatWithdrawStatusType } from 'src/api/generated/api';

import { getSchemaUtils } from 'src/components/hook-form';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    bank: z.string().optional().nullable(),
    status: schemaUtils.enum(FiatWithdrawStatusType),
    date: schemaUtils.date(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  bank: '',
  status: '' as any,
  date: '',
};
