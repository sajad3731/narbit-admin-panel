import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { CryptoWithdrawStatusType, CurrencyType } from '@/api/generated/api';

import { getSchemaUtils } from '@/components/hook-form';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    currency_types: z.array(schemaUtils.enum(CurrencyType)).optional(),
    status_types: z.array(schemaUtils.enum(CryptoWithdrawStatusType)).optional(),
    manual_verified: z
      .union([z.literal(''), z.literal('true'), z.literal('false')])
      .optional()
      .nullable(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  status_types: [],
  currency_types: [],
  manual_verified: null,
};
