import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

import { optionalField, getSchemaUtils } from 'src/components/hook-form';

export const getValidationSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      userId: z.string(),
      cardNumber: optionalField(schemaUtils.cardNumber()).nullish(),
      sheba: optionalField(schemaUtils.sheba()).nullish(),
    })
    .superRefine((data, ctx) => {
      if (!data.cardNumber && !data.sheba) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('card-or-sheba-required'),
          path: ['cardNumber'],
        });
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('card-or-sheba-required'),
          path: ['sheba'],
        });
      }
    });
};

export type FormValues = z.infer<ReturnType<typeof getValidationSchema>>;

export const defaultValues: FormValues = {
  userId: '',
  cardNumber: '',
  sheba: '',
};
