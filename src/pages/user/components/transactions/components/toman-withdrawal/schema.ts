import { z } from 'zod';

export const FormSchema = z.object({
  search: z.string().min(1, 'نام و نام خانوادگی الزامی است').min(3, 'حداقل ۳ کاراکتر وارد کنید'),
  markets: z
    .string()
    .min(1, 'سن الزامی است')
    .refine((val) => !Number.isNaN(Number(val)) && Number(val) > 0, {
      message: 'سن باید عددی مثبت باشد',
    }),
});

export type FormValues = z.infer<typeof FormSchema>;

export const defaultValues = {
  search: '',
  markets: '',
};
