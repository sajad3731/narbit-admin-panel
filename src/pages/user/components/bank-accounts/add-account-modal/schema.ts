import { z } from 'zod';

import { schemaUtils, optionalField } from 'src/components/hook-form';

export const validationSchema = z
  .object({
    userId: z.string(),
    cardNumber: optionalField(schemaUtils.cardNumber()).nullish(),
    sheba: optionalField(schemaUtils.sheba()).nullish(),
  })
  .superRefine((data, ctx) => {
    if (!data.cardNumber && !data.sheba) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'وارد کردن حداقل یکی از شماره کارت یا شماره شبا الزامی است.',
        path: ['cardNumber'],
      });
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'وارد کردن حداقل یکی از شماره کارت یا شماره شبا الزامی است.',
        path: ['sheba'],
      });
    }
  });

export type FormValues = z.infer<typeof validationSchema>;

export const defaultValues: FormValues = {
  userId: '',
  cardNumber: '',
  sheba: '',
};
