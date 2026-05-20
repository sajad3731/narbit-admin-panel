import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

import { KYCLevelType } from 'src/api/generated/api';

import { getSchemaUtils } from 'src/components/hook-form';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    depositType: schemaUtils.enum(KYCLevelType),
    date: schemaUtils.date(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  depositType: '' as any,
  date: '',
};
