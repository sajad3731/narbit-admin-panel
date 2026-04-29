import { z } from 'zod';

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

export type FormValues = z.infer<typeof FormSchema>;

export const defaultValues = {
  search: '',
  latest: '',
  accountStatus: '',
  userLevel: '',
  createdAt: '',
};
