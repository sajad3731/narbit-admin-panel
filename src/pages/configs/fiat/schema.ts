import { z } from 'zod';

import { NarbitDomainLibModelsTypesAuthTypesActivationStatusType } from '@/api/generated/api';

import { getSchemaUtils } from '@/components/hook-form';

type TranslateFn = (key: string) => string;

export const getFormSchema = (t: TranslateFn, arrayLength: number) => {
  const schemaUtils = getSchemaUtils(t);

  const itemSchema = z.object({
    id: z.string(),

    minimum_deposit_amount: z.string().min(1, t('field-required')),
    deposit_fee_percent: z.string().min(1, t('field-required')),
    minimum_deposit_fee_amount: z.string().min(1, t('field-required')),
    maximum_deposit_fee_amount: z.string().min(1, t('field-required')),

    minimum_withdraw_amount: z.string().min(1, t('field-required')),
    withdraw_fee_percent: z.string().min(1, t('field-required')),
    minimum_withdraw_fee_amount: z.string().min(1, t('field-required')),
    maximum_withdraw_fee_amount: z.string().min(1, t('field-required')),
    // Optional on the API; kept in the form so an edit sends it back unchanged.
    paya_transfer_limit: z.string().nullish(),

    deposit_status_type: schemaUtils
      .enum(NarbitDomainLibModelsTypesAuthTypesActivationStatusType)
      .default('ACTIVE'),
    withdraw_status_type: schemaUtils
      .enum(NarbitDomainLibModelsTypesAuthTypesActivationStatusType)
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
