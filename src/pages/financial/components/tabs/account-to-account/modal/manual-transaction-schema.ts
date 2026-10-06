import type { MappedSearchUsers } from '@/domains/user/mappers/search-users.mapper';
import { z } from 'zod';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg'];

// Convert Persian/Arabic digits to English and strip separators
const normalizeDigits = (value: string) =>
  value
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[,٬\s]/g, '');

export const manualTransactionSchema = z.object({
  // کاربر انتخاب‌شده از Autocomplete (null تا زمان انتخاب)
  user: z
    .custom<MappedSearchUsers>(
      (v) => typeof v === 'object' && v !== null && 'id' in v,
      'کاربر را انتخاب کنید'
    )
    .nullable()
    .refine((v): v is MappedSearchUsers => v !== null, 'کاربر را انتخاب کنید'),

  // شماره شبا مبدا (select)
  sourceSheba: z.string().min(1, 'شماره شبا مبدا را انتخاب کنید'),

  // حساب مقصد (select)
  destinationAccount: z.string().min(1, 'حساب مقصد را انتخاب کنید'),

  // مقدار واریز
  amount: z
    .string()
    .min(1, 'مقدار واریز را وارد کنید')
    .transform(normalizeDigits)
    .refine((v) => /^\d+$/.test(v) && Number(v) > 0, 'مقدار واریز معتبر نیست')
    .transform((v) => Number(v)),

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

export type ManualTransactionInput = z.input<typeof manualTransactionSchema>;
export type ManualTransactionValues = z.output<typeof manualTransactionSchema>;
