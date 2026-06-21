import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { KYCAssessRejectionReasonType } from '@/api/generated/api';

import { getSchemaUtils } from '@/components/hook-form';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    reason: schemaUtils.enum(KYCAssessRejectionReasonType).optional().nullable(),
    description: z.string().optional(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  reason: '' as any,
  description: '',
};
