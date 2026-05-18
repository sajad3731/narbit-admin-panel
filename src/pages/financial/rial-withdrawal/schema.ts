import { z } from 'zod';

import { FeatureDisplayType } from 'src/api/generated/api';

import { schemaUtils } from 'src/components/hook-form';

type TranslateFn = (key: string) => string;

export const getFormSchema = (t: TranslateFn) =>
  z.object({
    search: z.string().min(3, t('min-3-chars')).optional(),
    status: schemaUtils.enum(FeatureDisplayType).optional(),
    bank: schemaUtils.date().optional(),
  });

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  search: '',
  status: '' as any,
  bank: '',
};
