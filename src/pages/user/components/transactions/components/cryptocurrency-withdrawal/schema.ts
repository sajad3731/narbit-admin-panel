import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

import { KYCLevelType, OTCTradeStatusType } from 'src/api/generated/api';

import { getSchemaUtils } from 'src/components/hook-form';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    cryptocurrency: schemaUtils.enum(KYCLevelType),
    network: schemaUtils.enum(KYCLevelType),
    status: schemaUtils.enum(OTCTradeStatusType),
    date: schemaUtils.date(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  cryptocurrency: '' as any,
  network: '' as any,
  status: '' as any,
  date: '',
};
