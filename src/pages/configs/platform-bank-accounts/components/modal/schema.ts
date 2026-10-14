import { z } from 'zod';

import {
  BankType,
  FiatProviderType,
  FiatTransferType,
  NarbitDomainLibModelsTypesAuthTypesActivationStatusType,
  TransferMethodType,
} from '@/api/generated/api';
import { getSchemaUtils, optionalField } from '@/components/hook-form';
import { getShebaBank } from '@/utils/bank/sheba';

type TranslateFn = (key: string) => string;

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    // ── Visible inputs ──────────────────────────────────────────────────────
    // `bank_type` is derived from the sheba prefix and has no input of its own,
    // so an unrecognized prefix has to fail here — on a field the user can see —
    // instead of leaving `bank_type` empty and blocking submit with no message.
    sheba_number: schemaUtils
      .sheba()
      .refine((value) => Boolean(getShebaBank(value)), { error: t('sheba-bank-not-recognized') }),
    card_number: optionalField(schemaUtils.cardNumber()),
    account_number: schemaUtils.string(),
    fiat_transfer_type: schemaUtils.enum(FiatTransferType),
    transfer_method_type: schemaUtils.enum(TransferMethodType),
    is_automated: schemaUtils.boolean().default(false),
    is_default: schemaUtils.boolean().default(false),
    // ── Derived from the sheba inquiry endpoint (no visible input) ───────────
    bank_type: schemaUtils.enum(BankType),
    provider_type: optionalField(schemaUtils.enum(FiatProviderType)).optional(),
    account_name: schemaUtils.string(),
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
  is_default: false,
  bank_type: '' as BankType,
  provider_type: '' as FiatProviderType,
  account_name: '',
  status_type: 'ACTIVE',
};
