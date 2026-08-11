import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

/**
 * What the admin recorded about a transfer they made by hand. The address, the
 * hash and the date are what makes the record traceable, so they are required;
 * the explorer link is a convenience and can be left out.
 */
export const getManualFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    source_wallet_address: schemaUtils.string(),
    deposit_date: schemaUtils.date(),
    transaction_hash: schemaUtils.string(),
    transaction_link: optionalField(schemaUtils.url()),
  });
};

export type ManualFormValues = z.infer<ReturnType<typeof getManualFormSchema>>;

export const manualDefaultValues: ManualFormValues = {
  source_wallet_address: '',
  deposit_date: '',
  transaction_hash: '',
  transaction_link: null,
};
