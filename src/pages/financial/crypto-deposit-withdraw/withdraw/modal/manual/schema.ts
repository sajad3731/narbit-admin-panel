import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

/**
 * What the admin recorded about a transfer they made by hand. The fields are
 * named after the manual-completion body they are sent as; only the hash is
 * required there, and it is what makes the transfer traceable on the chain —
 * the rest is context worth asking for while the admin is still looking at it.
 *
 * The amount is deliberately absent: the ledger settles the amount blocked when
 * the user asked for the withdrawal, never a figure typed here.
 */
export const getManualFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    manual_source_address: schemaUtils.string(),
    manual_sent_at: schemaUtils.date(),
    manual_transaction_hash: schemaUtils.string(),
    manual_transaction_link: optionalField(schemaUtils.url()),
  });
};

export type ManualFormValues = z.infer<ReturnType<typeof getManualFormSchema>>;

export const manualDefaultValues: ManualFormValues = {
  manual_source_address: '',
  manual_sent_at: '',
  manual_transaction_hash: '',
  manual_transaction_link: null,
};
