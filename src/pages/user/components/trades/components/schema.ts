import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

export const getFormSchema = (t: TranslateFn) =>
  z.object({
    search: z.string().min(1, t('required-field')).min(3, t('min-3-chars')),
    markets: z
      .string()
      .min(1, t('required-field'))
      .refine((val) => !Number.isNaN(Number(val)) && Number(val) > 0, {
        message: t('must-be-positive-number'),
      }),
  });

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues = {
  search: '',
  markets: '',
};
