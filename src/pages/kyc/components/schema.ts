import { z } from 'zod';

import { KYCAssessStatusType } from 'src/api/generated/api';

import { schemaUtils } from 'src/components/hook-form';

type TranslateFn = (key: string) => string;

export const getFormSchema = (t: TranslateFn) =>
  z.object({
    search: z.string().min(3, t('min-3-chars')).optional(),
    date: schemaUtils.date().optional(),
    nationalCardStatus: schemaUtils.enum(KYCAssessStatusType).optional(),
    commitmentStatus: schemaUtils.enum(KYCAssessStatusType).optional(),
  });

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  search: '',
  date: '',
  nationalCardStatus: '' as any,
  commitmentStatus: '' as any,
};
