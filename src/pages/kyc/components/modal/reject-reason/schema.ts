import { z } from 'zod';

import { schemaUtils } from 'src/components/hook-form';

export const validationSchema = z.object({
  reason: schemaUtils.cardNumber(),
  description: schemaUtils.sheba(),
});

export type FormValues = z.infer<typeof validationSchema>;

export const defaultValues: FormValues = {
  reason: '',
  description: '',
};
