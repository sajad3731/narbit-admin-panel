import type { MappedSearchUsers } from '@/domains/user/mappers/search-users.mapper';
import { normalizeDigits } from '@/utils/number';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export const createNewFiatWithdrawSchema = (t: TFunction) =>
  z.object({
    user: z
      .custom<MappedSearchUsers>(
        (v) => typeof v === 'object' && v !== null && 'id' in v,
        t('select-user')
      )
      .nullable()
      .refine((v): v is MappedSearchUsers => v !== null, t('select-user')),

    sheba: z.string().min(1, t('select-sheba')),

    amount: z
      .string()
      .min(1, t('enter-withdraw-amount'))
      .transform(normalizeDigits)
      .refine((v) => /^\d+$/.test(v) && Number(v) > 0, t('invalid-withdraw-amount'))
      .transform((v) => Number(v)),
  });

export type NewFiatWithdrawSchema = ReturnType<typeof createNewFiatWithdrawSchema>;
export type NewFiatWithdrawInput = z.input<NewFiatWithdrawSchema>;
export type NewFiatWithdrawValues = z.output<NewFiatWithdrawSchema>;

// import type { MappedSearchUsers } from '@/domains/user/mappers/search-users.mapper';
// import { z } from 'zod';

// // Convert Persian/Arabic digits to English and strip separators
// const normalizeDigits = (value: string) =>
//   value
//     .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
//     .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
//     .replace(/[,٬\s]/g, '');

// export const newFiatWithdrawSchema = z.object({
//   // کاربر انتخاب‌شده از Autocomplete (null تا زمان انتخاب)
//   user: z
//     .custom<MappedSearchUsers>(
//       (v) => typeof v === 'object' && v !== null && 'id' in v,
//       'کاربر را انتخاب کنید'
//     )
//     .nullable()
//     .refine((v): v is MappedSearchUsers => v !== null, 'کاربر را انتخاب کنید'),

//   // شماره شبا مبدا (select)
//   sheba: z.string().min(1, 'شماره شبا را انتخاب کنید'),

//   // مقدار برداشت
//   amount: z
//     .string()
//     .min(1, 'مقدار برداشت را وارد کنید')
//     .transform(normalizeDigits)
//     .refine((v) => /^\d+$/.test(v) && Number(v) > 0, 'مقدار برداشت معتبر نیست')
//     .transform((v) => Number(v)),
// });

// export type NewFiatWithdrawInput = z.input<typeof newFiatWithdrawSchema>;
// export type NewFiatWithdrawValues = z.output<typeof newFiatWithdrawSchema>;
