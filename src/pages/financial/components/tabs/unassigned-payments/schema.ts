import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { getSchemaUtils } from '@/components/hook-form';

// ----------------------------------------------------------------------

export const getRefundSchema = (t: TranslateFn) =>
  z.object({
    reason: getSchemaUtils(t).string(),
  });

export type RefundFormValues = z.input<ReturnType<typeof getRefundSchema>>;

export const refundDefaults: RefundFormValues = {
  reason: '',
};
