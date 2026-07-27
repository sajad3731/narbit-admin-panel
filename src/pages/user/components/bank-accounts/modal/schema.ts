import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

export const getValidationSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      card_number: optionalField(schemaUtils.cardNumber()).nullish(),
      sheba_number: optionalField(schemaUtils.sheba()).nullish(),
    })
    .superRefine((data, ctx) => {
      if (!data.card_number && !data.sheba_number) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('card-or-sheba-required'),
          path: ['card_number'],
        });
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('card-or-sheba-required'),
          path: ['sheba_number'],
        });
      }
    });
};

export type FormValues = z.infer<ReturnType<typeof getValidationSchema>>;

export const defaultValues: FormValues = {
  card_number: '',
  sheba_number: '',
};
