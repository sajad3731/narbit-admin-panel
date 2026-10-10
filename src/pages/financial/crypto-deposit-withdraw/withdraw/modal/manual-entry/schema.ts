import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { VirtualMachineType } from '@/api/generated/api';

import { getSchemaUtils } from '@/components/hook-form';
import { MappedSearchUsers } from '@/domains/user/mappers/search-users.mapper';
import { normalizeDigits } from '@/utils/number';

/**
 * A withdrawal the admin enters by hand, for a transfer that never went through
 * the platform. Every field the design asks for is required — the record is only
 * worth keeping if it says who, how much, and where it went.
 *
 * There is no endpoint to send this to yet: the admin-crypto API exposes no
 * POST on withdrawals, only the per-withdrawal approve / reject / complete /
 * revert. The field names are the ones the rest of the domain uses, so they are
 * the likely shape of that body, but they are not a contract until it exists.
 */
export const getManualEntrySchema = (t: TranslateFn, addressRegex?: string) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    user: z
      .custom<MappedSearchUsers>(
        (v) => typeof v === 'object' && v !== null && 'id' in v,
        'کاربر را انتخاب کنید'
      )
      .nullable()
      .refine((v): v is MappedSearchUsers => v !== null, 'کاربر را انتخاب کنید'),
    currency_type: schemaUtils.string(),
    network_currency_type: schemaUtils.enum(VirtualMachineType),
    amount: z
      .string('این فیلد الزامی است')
      .transform(normalizeDigits)
      .refine((v) => /^\d+$/.test(v) && Number(v) > 0, 'مقدار برداشت معتبر نیست')
      .transform((v) => Number(v)),
    destination_address: schemaUtils.string().refine(
      (value) => {
        if (!addressRegex) return true; // no network selected yet
        try {
          return new RegExp(addressRegex).test(value.trim());
        } catch {
          return true; // malformed regex from the API: don't block the admin
        }
      },
      { message: t('invalid-wallet-address') }
    ),
  });
};

export type ManualEntryValues = z.infer<ReturnType<typeof getManualEntrySchema>>;
