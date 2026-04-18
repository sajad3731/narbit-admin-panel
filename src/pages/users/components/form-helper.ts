import type { KYCLevelType, UserActivationStatusType } from 'src/api/generated/api';

import { z } from 'zod';

// 1) zod schema
export const FormSchema = z.object({
  search: z.string().min(1, 'نام و نام خانوادگی الزامی است').min(3, 'حداقل ۳ کاراکتر وارد کنید'),
  latest: z.string().min(1, 'ایمیل الزامی است').email('ایمیل معتبر نیست'),
  accountStatus: z
    .string()
    .min(1, 'سن الزامی است')
    .refine((val) => !Number.isNaN(Number(val)) && Number(val) > 0, {
      message: 'سن باید عددی مثبت باشد',
    }),
  userLevel: z.string().min(1, 'انتخاب شهر الزامی است'),
  createdAt: z.string().min(1, 'انتخاب نقش الزامی است'),
});

// schema return type
export type FormValues = z.infer<typeof FormSchema>;

// ----------------------------------------------------------------------

export const defaultValues = {
  search: '',
  latest: '',
  accountStatus: '',
  userLevel: '',
  createdAt: '',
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

export const ACCOUNT_STATUS: {
  value: UserActivationStatusType;
  label: string;
}[] = [
  { value: 'ACTIVE', label: 'user-status.active' },
  { value: 'INACTIVE', label: 'user-status.inactive' },
  { value: 'BLOCKED', label: 'user-status.blocked' },
];

export const LATEST_MOCK: {
  value: string;
  label: string;
}[] = [
  { value: 'admin', label: 'مدیر' },
  { value: 'editor', label: 'ویرایشگر' },
  { value: 'viewer', label: 'بازدیدکننده' },
];
