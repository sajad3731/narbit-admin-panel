import { z } from 'zod';

import { KYCLevelType } from 'src/api/generated/api';

import { schemaUtils } from 'src/components/hook-form';

export const FormSchema = z.object({
  search: z.string().min(3),
  bank: schemaUtils.enum(KYCLevelType),
});

export type FormValues = z.infer<typeof FormSchema>;

export const defaultValues: FormValues = {
  search: '',
  bank: '' as any,
};
