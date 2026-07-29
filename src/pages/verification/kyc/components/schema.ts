import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { KYCAssessStatusType } from '@/api/generated/api';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    search: optionalField(schemaUtils.string()).nullable(),
    nationalCardAssessType: optionalField(schemaUtils.enum(KYCAssessStatusType)).nullable(),
    commitmentDocumentStatus: optionalField(schemaUtils.enum(KYCAssessStatusType)).nullable(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  search: '',
  nationalCardAssessType: '' as any,
  commitmentDocumentStatus: '' as any,
};
