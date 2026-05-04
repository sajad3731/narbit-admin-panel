import { z } from 'zod';

import { KYCAssessStatusType } from 'src/api/generated/api';

import { schemaUtils } from 'src/components/hook-form';

export const FormSchema = z.object({
  search: z.string().min(3, 'حداقل ۳ کاراکتر وارد کنید').optional(),
  date: schemaUtils.date().optional(),
  nationalCardStatus: schemaUtils.enum(KYCAssessStatusType).optional(),
  commitmentStatus: schemaUtils.enum(KYCAssessStatusType).optional(),
});

export type FormValues = z.infer<typeof FormSchema>;

export const defaultValues: FormValues = {
  search: '',
  date: '',
  nationalCardStatus: '' as any,
  commitmentStatus: '' as any,
};
