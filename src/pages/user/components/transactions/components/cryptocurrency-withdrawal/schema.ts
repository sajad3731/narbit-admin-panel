import { z } from 'zod';

import { KYCLevelType } from 'src/api/generated/api';

import { schemaUtils } from 'src/components/hook-form';

export const FormSchema = z.object({
  cryptocurrency: schemaUtils.enum(KYCLevelType),
  network: schemaUtils.enum(KYCLevelType),
  status: schemaUtils.enum(KYCLevelType),
  date: schemaUtils.date(),
});

export type FormValues = z.infer<typeof FormSchema>;

export const defaultValues: FormValues = {
  cryptocurrency: '' as any,
  network: '' as any,
  status: '' as any,
  date: '',
};
