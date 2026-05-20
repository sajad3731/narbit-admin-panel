import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

import { KYCAssessStatusType } from 'src/api/generated/api';

import { getSchemaUtils } from 'src/components/hook-form';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    search: z.string().min(3, t('min-3-chars')).optional(),
    date: schemaUtils.date().optional(),
    nationalCardStatus: schemaUtils.enum(KYCAssessStatusType).optional(),
    commitmentStatus: schemaUtils.enum(KYCAssessStatusType).optional(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  search: '',
  date: '',
  nationalCardStatus: '' as any,
  commitmentStatus: '' as any,
};
