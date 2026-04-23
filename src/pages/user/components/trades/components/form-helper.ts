import type { KYCLevelType } from 'src/api/generated/api';

import { z } from 'zod';

// 1) zod schema
export const FormSchema = z.object({
  search: z.string().min(1, 'نام و نام خانوادگی الزامی است').min(3, 'حداقل ۳ کاراکتر وارد کنید'),
  markets: z
    .string()
    .min(1, 'سن الزامی است')
    .refine((val) => !Number.isNaN(Number(val)) && Number(val) > 0, {
      message: 'سن باید عددی مثبت باشد',
    }),
});

// schema return type
export type FormValues = z.infer<typeof FormSchema>;

// ----------------------------------------------------------------------

export const defaultValues = {
  search: '',
  markets: '',
};

// ----------------------------------------------------------------------

export const USER_LEVEL: {
  value: KYCLevelType;
  label: string;
}[] = [
  { value: 'ZEROTH', label: 'kyc-level.zeroth' },
  { value: 'BASIC', label: 'kyc-level.basic' },
  { value: 'FIRST', label: 'kyc-level.first' },
  { value: 'SECOND', label: 'kyc-level.second' },
];
