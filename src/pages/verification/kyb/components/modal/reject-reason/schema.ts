import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

/**
 * KYB rejections are free text — unlike KYC there is no reason enum, the
 * endpoint takes a single `rejection_reason` string.
 */
export const getFormSchema = (t: TranslateFn) =>
  z.object({
    rejection_reason: z
      .string()
      .trim()
      .min(1, { error: t('rejection-reason-required') }),
  });

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  rejection_reason: '',
};
