import { z } from 'zod';

export const validationSchema = z.object({
  reason: z.string().optional(),
  description: z.string().optional(),
});

export type FormValues = z.infer<typeof validationSchema>;

export const defaultValues: FormValues = {
  reason: '',
  description: '',
};
