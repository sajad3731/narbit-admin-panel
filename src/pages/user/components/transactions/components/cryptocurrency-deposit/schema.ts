import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

import { KYCLevelType } from 'src/api/generated/api';

import { getSchemaUtils } from 'src/components/hook-form';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    search: z.string().min(1, t('required-field')).min(3, t('min-3-chars')),
    network: schemaUtils.enum(KYCLevelType),
    date: schemaUtils.date(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  search: '',
  network: '' as any,
  date: '',
};
