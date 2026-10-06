import { z } from 'zod';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg'];

export const manualFiatWithdrawSchema = z.object({
  // حساب مبدا (select)
  sourceAccount: z.string().min(1, 'حساب مبدا را انتخاب کنید'),

  // کد رهگیری
  trackingCode: z.string().trim().min(1, 'کد رهگیری را وارد کنید'),

  // آپلود فایل
  file: z
    .custom<File>((f) => typeof File !== 'undefined' && f instanceof File, {
      message: 'فایل رسید را آپلود کنید',
    })
    .refine((f) => ACCEPTED_IMAGE_TYPES.includes(f.type), 'فرمت فایل باید PNG یا JPG باشد')
    .refine((f) => f.size <= MAX_FILE_SIZE, 'حجم فایل نباید بیشتر از ۵ مگابایت باشد'),
});

export type ManualFiatWithdrawInput = z.input<typeof manualFiatWithdrawSchema>;
export type ManualFiatWithdrawValues = z.output<typeof manualFiatWithdrawSchema>;
