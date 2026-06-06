import { z } from 'zod';

import {
  BankType,
  FiatTransferType,
  NarbitDomainLibModelsTypesAuthTypesActivationStatusType,
  TransferMethodType,
} from 'src/api/generated/api';
import { getSchemaUtils, optionalField } from 'src/components/hook-form';

type TranslateFn = (key: string) => string;

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    // ── Visible inputs ──────────────────────────────────────────────────────
    sheba_number: schemaUtils.sheba(),
    card_number: optionalField(schemaUtils.cardNumber()).optional().nullable(),
    account_number: schemaUtils.string(),
    fiat_transfer_type: schemaUtils.enum(FiatTransferType),
    transfer_method_type: schemaUtils.enum(TransferMethodType),
    is_automated: schemaUtils.boolean().default(false),
    // ── Derived from the sheba inquiry endpoint (no visible input) ───────────
    bank_type: optionalField(schemaUtils.enum(BankType)),
    account_name: optionalField(schemaUtils.string()).optional().nullable(),
    status_type: optionalField(
      schemaUtils.enum(NarbitDomainLibModelsTypesAuthTypesActivationStatusType)
    ).default('ACTIVE'),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  sheba_number: '',
  card_number: '',
  account_number: '',
  fiat_transfer_type: '' as FiatTransferType,
  transfer_method_type: '' as TransferMethodType,
  is_automated: false,
  bank_type: undefined as any,
  account_name: '',
  status_type: 'ACTIVE',
};
