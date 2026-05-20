import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

import { KYCLevelType } from 'src/api/generated/api';

import { getSchemaUtils } from 'src/components/hook-form';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    search: z.string().min(3, t('min-3-chars')),
    bank: schemaUtils.enum(KYCLevelType),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  search: '',
  bank: '' as any,
};
