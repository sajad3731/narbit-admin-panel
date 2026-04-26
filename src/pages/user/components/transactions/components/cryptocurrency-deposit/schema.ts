import { z } from 'zod';

import { KYCLevelType } from 'src/api/generated/api';

import { schemaUtils } from 'src/components/hook-form';

export const FormSchema = z.object({
  search: z.string().min(1, 'نام و نام خانوادگی الزامی است').min(3, 'حداقل ۳ کاراکتر وارد کنید'),
  network: schemaUtils.enum(KYCLevelType),
  date: schemaUtils.date(),
});

export type FormValues = z.infer<typeof FormSchema>;

export const defaultValues: FormValues = {
  search: '',
  network: '' as any,
  date: '',
};
