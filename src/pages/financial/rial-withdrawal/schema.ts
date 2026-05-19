import { z } from 'zod';

import { FiatWithdrawStatusType } from 'src/api/generated/api';

import { schemaUtils, optionalField } from 'src/components/hook-form';

type TranslateFn = (key: string) => string;

export const getFormSchema = (t: TranslateFn) =>
  z.object({
    search: z.string().min(3, t('min-3-chars')).optional(),
    status: optionalField(schemaUtils.enum(FiatWithdrawStatusType)).optional(),
    bank: z.string().optional(),
  });

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  search: '',
  status: '' as any,
  bank: '',
};
