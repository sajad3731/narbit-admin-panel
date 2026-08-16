import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { NetworkCurrencyType } from '@/api/generated/api';

import { getSchemaUtils } from '@/components/hook-form';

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
export const getManualEntrySchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    user_uuid: schemaUtils.string(),
    source_address: schemaUtils.string(),
    currency_type: schemaUtils.string(),
    network_currency_type: schemaUtils.enum(NetworkCurrencyType),
    amount: schemaUtils.string(),
    service_fee: schemaUtils.string(),
    destination_address: schemaUtils.string(),
  });
};

export type ManualEntryValues = z.infer<ReturnType<typeof getManualEntrySchema>>;

export const manualEntryDefaultValues: ManualEntryValues = {
  user_uuid: '',
  source_address: '',
  currency_type: '',
  network_currency_type: '' as any,
  amount: '',
  service_fee: '',
  destination_address: '',
};
