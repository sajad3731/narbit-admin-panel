// manual-transaction-schema.ts
import type { TFunction } from 'i18next';
import type { MappedSearchUsers } from '@/domains/user/mappers/search-users.mapper';
import { z } from 'zod';
import { normalizeDigits } from '@/utils/number';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg'];

export const createManualTransactionSchema = (t: TFunction) =>
  z.object({
    user: z
      .custom<MappedSearchUsers>(
        (v) => typeof v === 'object' && v !== null && 'id' in v,
        t('select-user')
      )
      .nullable()
      .refine((v): v is MappedSearchUsers => v !== null, t('select-user')),

    sourceSheba: z.string().min(1, t('select-source-sheba')),

    destinationAccount: z.string().min(1, t('select-destination-account')),

    amount: z
      .string()
      .min(1, t('enter-deposit-amount'))
      .transform(normalizeDigits)
      .refine((v) => /^\d+$/.test(v) && Number(v) > 0, t('invalid-deposit-amount'))
      .transform((v) => Number(v)),

    trackingCode: z.string().trim().min(1, t('enter-tracking-code')),

    file: z
      .custom<File>((f) => typeof File !== 'undefined' && f instanceof File, {
        message: t('upload-receipt'),
      })
      .refine((f) => ACCEPTED_IMAGE_TYPES.includes(f.type), t('file-type-png-jpg'))
      .refine((f) => f.size <= MAX_FILE_SIZE, t('file-size', { size: 5 })),
  });

// Types don't depend on the messages, so infer them from the factory's return type
export type ManualTransactionSchema = ReturnType<typeof createManualTransactionSchema>;
export type ManualTransactionInput = z.input<ManualTransactionSchema>;
export type ManualTransactionValues = z.output<ManualTransactionSchema>;
