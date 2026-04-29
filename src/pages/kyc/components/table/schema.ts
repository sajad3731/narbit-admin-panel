import { z } from 'zod';

import { KYCRequestStatusType } from 'src/api/generated/api';

import { schemaUtils } from 'src/components/hook-form';

export const FormSchema = z.object({
  search: z.string().min(3, 'حداقل ۳ کاراکتر وارد کنید'),
  date: schemaUtils.date(),
  nationalCardStatus: schemaUtils.enum(KYCRequestStatusType),
  commitmentStatus: schemaUtils.enum(KYCRequestStatusType),
});

export type FormValues = z.infer<typeof FormSchema>;

export const defaultValues: FormValues = {
  search: '',
  date: '',
  nationalCardStatus: '' as any,
  commitmentStatus: '' as any,
};
