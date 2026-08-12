import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { getSchemaUtils } from '@/components/hook-form';

/**
 * The reason travels back to the user, so the endpoint requires it — the field
 * is named after the body it is sent as.
 */
export const getRejectFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    rejection_reason: schemaUtils.string(),
  });
};

export type RejectFormValues = z.infer<ReturnType<typeof getRejectFormSchema>>;

export const rejectDefaultValues: RejectFormValues = {
  rejection_reason: '',
};
