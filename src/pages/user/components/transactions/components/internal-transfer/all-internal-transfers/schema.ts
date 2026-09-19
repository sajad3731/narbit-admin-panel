import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { CurrencyType } from '@/api/generated/api';

import { getSchemaUtils } from '@/components/hook-form';

// ----------------------------------------------------------------------

/**
 * Which side of the transfer this user stands on. The endpoint filters by the
 * sender or the receiver, never "either", so the table reads one side at a time.
 */
export const TRANSFER_DIRECTION = [
  { value: 'RECEIVED', label: 'transactions.received' },
  { value: 'SENT', label: 'transactions.sent' },
] as const;

export type TransferDirection = (typeof TRANSFER_DIRECTION)[number]['value'];

// ----------------------------------------------------------------------

/**
 * Every field but `direction` is named after its query parameter, since
 * `useTableSearchParams` sends filter fields under their own names. `direction`
 * is form-only: it picks which user-uuid parameter carries this user.
 *
 * `status_type` is left out on purpose — the API types it as a free string, so
 * there is no set of values to offer.
 */
export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      direction: z.enum(['RECEIVED', 'SENT']),
      currency_type: schemaUtils.enum(CurrencyType).nullable(),
    })
    .extend(schemaUtils.dateRange('created_at_from', 'created_at_to'))
    .superRefine(schemaUtils.dateRangeRefine('created_at_from', 'created_at_to'));
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  direction: 'RECEIVED',
  currency_type: null,
  created_at_from: null,
  created_at_to: null,
};
