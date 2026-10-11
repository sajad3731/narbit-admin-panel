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

