import { z } from 'zod';

import { BankType, FiatTransferType, TransferMethodType } from 'src/api/generated/api';
import { getSchemaUtils, optionalField } from 'src/components/hook-form';

type TranslateFn = (key: string) => string;

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    // ── Visible inputs ──────────────────────────────────────────────────────
    sheba_number: schemaUtils.sheba(),
    card_number: optionalField(schemaUtils.cardNumber()).optional().nullable(),
    account_number: schemaUtils.string(),
    fiat_transfer_type: z.nativeEnum(FiatTransferType),
    transfer_method_type: z.nativeEnum(TransferMethodType),
    // ── Derived from the sheba inquiry endpoint (no visible input) ───────────
    bank_type: z.nativeEnum(BankType).optional(),
    account_name: optionalField(schemaUtils.string()).optional().nullable(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  sheba_number: '',
  card_number: '',
  account_number: '',
  fiat_transfer_type: '' as FiatTransferType,
  transfer_method_type: '' as TransferMethodType,
  bank_type: undefined,
  account_name: '',
};
