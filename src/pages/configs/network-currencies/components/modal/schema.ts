import type { TranslateFn } from '@/types/schema.types';
import type { CurrencyType } from '@/api/generated/api';

import { z } from 'zod';

import {
  NarbitDomainLibModelsTypesAuthTypesActivationStatusType,
  NetworkCurrencyType,
  NetworkType,
  VirtualMachineType,
} from '@/api/generated/api';

import { getSchemaUtils } from '@/components/hook-form';

// ----------------------------------------------------------------------

/** A positive decimal, kept as the raw string the input holds. */
const decimalString = (t: TranslateFn, { required }: { required: boolean }) => {
  const pattern = z
    .string()
    .regex(/^\d+(\.\d+)?$/, { error: t('network-currencies.invalid-amount') });

  return required
    ? pattern.min(1, { error: t('field-required') })
    : z.union([z.literal(''), pattern]);
};

/**
 * An explorer URL template, or the empty input that means the config has none.
 *
 * A template is only useful once the chain's explorer address is combined with a
 * placeholder for the hash or the address — the backend fills whatever sits
 * between the braces, so a URL without one would render a link that always
 * points at the same page. Both halves are therefore required of a filled-in
 * template, and nothing is assumed about the placeholder's name.
 */
const urlTemplate = (t: TranslateFn) =>
  z.union([
    z.literal(''),
    z
      .string()
      .regex(/^https?:\/\/\S+$/, { error: t('network-currencies.invalid-url-template') })
      .regex(/\{[^{}]+\}/, { error: t('network-currencies.url-template-needs-placeholder') }),
  ]);

/**
 * The pattern a withdraw destination address is checked against, or the empty
 * input that means the config has none. It is only accepted once it compiles,
 * so a typo cannot reach the backend and reject every address on the network.
 */
const addressRegex = (t: TranslateFn) =>
  z.string().refine(
    (value) => {
      if (!value.trim()) return true;
      try {
        new RegExp(value);
        return true;
      } catch {
        return false;
      }
    },
    { error: t('network-currencies.invalid-address-regex') }
  );

// ============================= SHARED FIELDS ============================= //

/**
 * The fields both the create and the update endpoints accept. Everything that
 * identifies the config (currency, chain, standard) is create-only — it cannot
 * be changed afterwards, so it is not part of this block.
 */
const getEditableFields = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return {
    token_unit: z.string().min(1, { error: t('field-required') }),
    precision: schemaUtils.numberInput({ int: true, min: 0, error: t('field-required') }),
    required_confirmations: schemaUtils.numberInput({
      int: true,
      min: 0,
      error: t('field-required'),
    }),
    contract_address: z.string().optional().nullable(),
    address_regex: addressRegex(t),
    gas_usage: decimalString(t, { required: false }),
    minimum_deposit_amount: decimalString(t, { required: true }),
    minimum_withdraw_amount: decimalString(t, { required: false }),
    withdraw_fee: decimalString(t, { required: false }),
    aggregation_enabled: z.boolean().default(false),
    minimum_aggregation_amount: decimalString(t, { required: false }),
    gas_topup_amount: decimalString(t, { required: false }),
    native_reserve_amount: decimalString(t, { required: false }),
    hot_balance_ceiling: decimalString(t, { required: false }),
    admin_approval_threshold_amount: decimalString(t, { required: false }),
    explorer_transaction_url_template: urlTemplate(t),
    explorer_address_url_template: urlTemplate(t),
    status_type: schemaUtils
      .enum(NarbitDomainLibModelsTypesAuthTypesActivationStatusType)
      .default('ACTIVE'),
    /**
     * A network can be closed for one direction while the config itself stays
     * active — withdrawing is halted without hiding the deposit address, and the
     * other way around.
     */
    withdraw_status_type: schemaUtils
      .enum(NarbitDomainLibModelsTypesAuthTypesActivationStatusType)
      .default('ACTIVE'),
    deposit_status_type: schemaUtils
      .enum(NarbitDomainLibModelsTypesAuthTypesActivationStatusType)
      .default('ACTIVE'),
  };
};

const editableDefaultValues = {
  token_unit: '',
  precision: 0,
  required_confirmations: 0,
  contract_address: '',
  address_regex: '',
  gas_usage: '',
  minimum_deposit_amount: '',
  minimum_withdraw_amount: '',
  withdraw_fee: '',
  aggregation_enabled: false,
  minimum_aggregation_amount: '',
  gas_topup_amount: '',
  native_reserve_amount: '',
  hot_balance_ceiling: '',
  admin_approval_threshold_amount: '',
  explorer_transaction_url_template: '',
  explorer_address_url_template: '',
  status_type: 'ACTIVE' as NarbitDomainLibModelsTypesAuthTypesActivationStatusType,
  withdraw_status_type: 'ACTIVE' as NarbitDomainLibModelsTypesAuthTypesActivationStatusType,
  deposit_status_type: 'ACTIVE' as NarbitDomainLibModelsTypesAuthTypesActivationStatusType,
};

// ============================= CREATE ============================= //

export const getCreateFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    currency_type: schemaUtils.currencyCode(),
    virtual_machine_type: schemaUtils.enum(VirtualMachineType),
    network_type: schemaUtils.enum(NetworkType),
    network_currency_type: schemaUtils.enum(NetworkCurrencyType),
    ...getEditableFields(t),
  });
};

export type CreateFormValues = z.infer<ReturnType<typeof getCreateFormSchema>>;

export const createDefaultValues: CreateFormValues = {
  currency_type: '' as CurrencyType,
  virtual_machine_type: '' as VirtualMachineType,
  network_type: 'MAINNET',
  network_currency_type: '' as NetworkCurrencyType,
  ...editableDefaultValues,
};

// ============================= EDIT ============================= //

export const getEditFormSchema = (t: TranslateFn) => z.object(getEditableFields(t));

export type EditFormValues = z.infer<ReturnType<typeof getEditFormSchema>>;

export const editDefaultValues: EditFormValues = { ...editableDefaultValues };
