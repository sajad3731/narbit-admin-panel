import { z } from 'zod';

import {
  KYCLevelType,
  NarbitDomainLibModelsTypesUserTypesActivationStatusType,
} from 'src/api/generated/api';

import { getSchemaUtils } from 'src/components/hook-form';

type TranslateFn = (key: string) => string;

export const getFormSchema = (t: TranslateFn, arrayLength: number) => {
  const schemaUtils = getSchemaUtils(t);

  const itemSchema = z.object({
    id: z.string(),
    level: schemaUtils.enum(KYCLevelType),

    fiat_maximum_deposit_amount_24h_irr: z.string().min(1, t('field-required')),
    fiat_maximum_withdraw_amount_24h_irr: z.string().min(1, t('field-required')),
    fiat_maximum_automatic_withdraw_amount_24h_irr: z.string().min(1, t('field-required')),
    crypto_maximum_deposit_amount_24h_irr: z.string().min(1, t('field-required')),
    crypto_maximum_withdraw_amount_24h_irr: z.string().min(1, t('field-required')),
    crypto_maximum_automatic_withdraw_amount_24h_irr: z.string().min(1, t('field-required')),

    fiat_deposit_status_type: schemaUtils
      .enum(NarbitDomainLibModelsTypesUserTypesActivationStatusType)
      .default('ACTIVE'),
    fiat_withdraw_status_type: schemaUtils
      .enum(NarbitDomainLibModelsTypesUserTypesActivationStatusType)
      .default('ACTIVE'),
    crypto_deposit_status_type: schemaUtils
      .enum(NarbitDomainLibModelsTypesUserTypesActivationStatusType)
      .default('ACTIVE'),
    crypto_withdraw_status_type: schemaUtils
      .enum(NarbitDomainLibModelsTypesUserTypesActivationStatusType)
      .default('ACTIVE'),
  });

  return z.object({
    items: z.array(itemSchema).length(arrayLength),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  items: [],
};
