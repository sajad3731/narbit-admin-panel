import { z } from 'zod';

import { KYCAssessStatusType } from 'src/api/generated/api';

import { schemaUtils } from 'src/components/hook-form';

type TranslateFn = (key: string) => string;

export const getFormSchema = (t: TranslateFn) =>
  z.object({
    search: z.string().optional(),
    statuses: schemaUtils.enum(KYCAssessStatusType).optional(),
    types: schemaUtils.enum(KYCAssessStatusType).optional(),
    tags: schemaUtils.enum(KYCAssessStatusType).optional(),
  });

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  search: '',
  statuses: '' as any,
  types: '' as any,
  tags: '' as any,
};
