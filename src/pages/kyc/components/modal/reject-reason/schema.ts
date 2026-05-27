import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

import { KYCAssessRejectionReasonType } from 'src/api/generated/api';

import { getSchemaUtils } from 'src/components/hook-form';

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
