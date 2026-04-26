import { z } from 'zod';

import { KYCLevelType } from 'src/api/generated/api';

import { schemaUtils } from 'src/components/hook-form';

export const FormSchema = z.object({
  depositType: schemaUtils.enum(KYCLevelType),
  date: schemaUtils.date(),
});

export type FormValues = z.infer<typeof FormSchema>;

export const defaultValues: FormValues = {
  depositType: '' as any,
  date: '',
};
