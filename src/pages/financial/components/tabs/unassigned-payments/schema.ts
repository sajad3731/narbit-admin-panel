import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { getSchemaUtils } from '@/components/hook-form';

// ----------------------------------------------------------------------

export const getAssignSchema = (t: TranslateFn) =>
  z.object({
    user_uuid: z.string().min(1, t('required-field')),
  });

export type AssignFormValues = z.input<ReturnType<typeof getAssignSchema>>;

export const assignDefaults: AssignFormValues = {
  user_uuid: '',
};

// ----------------------------------------------------------------------

export const getRefundSchema = (t: TranslateFn) =>
  z.object({
    reason: getSchemaUtils(t).string(),
  });

export type RefundFormValues = z.input<ReturnType<typeof getRefundSchema>>;

export const refundDefaults: RefundFormValues = {
  reason: '',
};
