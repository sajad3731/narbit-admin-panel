import { z } from 'zod';

import { schemaUtils } from 'src/components/hook-form';

export const validationSchema = z.object({
  cardNumber: schemaUtils.cardNumber(),
  sheba: schemaUtils.sheba(),
});

export type FormValues = z.infer<typeof validationSchema>;

export const defaultValues: FormValues = {
  cardNumber: '',
  sheba: '',
};
