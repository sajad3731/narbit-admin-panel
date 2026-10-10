import type {
  NetworkCurrencyConfigOutputDTOV1,
  NetworkCurrencyType,
  UpdateNetworkCurrencyConfigRestInputDTOV1,
} from '@/api/generated/api';

import { cleanEmptyParams } from '@/utils/params';

import {
  toMeaningfulAmount,
  toOptionalAddressRegex,
  toOptionalContractAddress,
  toOptionalUrlTemplate,
} from '../network-currencies.rules';

// ================================================================= //

/** Amounts are handled exactly as on create — raw strings, `''` meaning unset. */
export interface MappedUpdateNetworkCurrencyConfigInput extends Omit<
  UpdateNetworkCurrencyConfigRestInputDTOV1,
  | 'gas_usage'
  | 'minimum_deposit_amount'
  | 'minimum_withdraw_amount'
  | 'withdraw_fee'
  | 'minimum_aggregation_amount'
  | 'gas_topup_amount'
  | 'native_reserve_amount'
  | 'hot_balance_ceiling'
  | 'admin_approval_threshold_amount'
> {
  id: string;
  /**
   * The standard the config was created with. It cannot be edited, so it is not
   * part of the payload — it only decides whether a contract address applies.
   */
  network_currency_type?: NetworkCurrencyType | null;
  gas_usage?: string;
  minimum_deposit_amount: string;
  minimum_withdraw_amount?: string;
  withdraw_fee?: string;
  minimum_aggregation_amount?: string;
  gas_topup_amount?: string;
  native_reserve_amount?: string;
  hot_balance_ceiling?: string;
  admin_approval_threshold_amount?: string;
}

export const mapUpdateNetworkCurrencyConfigInput = ({
  id,
  network_currency_type,
  contract_address,
  address_regex,
  explorer_transaction_url_template,
  explorer_address_url_template,
  ...input
}: MappedUpdateNetworkCurrencyConfigInput): UpdateNetworkCurrencyConfigRestInputDTOV1 & {
  id: string;
} =>
  ({
    // Same as on create: a blank input is left out, not sent as `''`.
    ...cleanEmptyParams(input),
    id,
    // Kept outside the cleaning — here `null` is the only way to clear a contract
    // address that was set, and a dropped key would leave the old one in place.
    contract_address: toOptionalContractAddress(contract_address, network_currency_type),
    address_regex: toOptionalAddressRegex(address_regex),
    // Likewise, an emptied explorer template has to travel as `null` to be
    // cleared rather than silently keep the URL it had.
    explorer_transaction_url_template: toOptionalUrlTemplate(explorer_transaction_url_template),
    explorer_address_url_template: toOptionalUrlTemplate(explorer_address_url_template),
  }) as UpdateNetworkCurrencyConfigRestInputDTOV1 & { id: string };

// ================================================================= //

export type MappedNetworkCurrencyConfigFormValues = ReturnType<
  typeof mapNetworkCurrencyConfigToFormValues
>;

/**
 * The inverse of the mapper above: the editable part of a config, shaped for the
 * edit form. An amount the backend has no value for becomes the empty input the
 * form represents "unset" with, so a round-trip leaves it unset, and every amount
 * arrives stripped of the padding zeros the backend stores it with.
 */
export const mapNetworkCurrencyConfigToFormValues = (config: NetworkCurrencyConfigOutputDTOV1) => ({
  token_unit: config.token_unit,
  precision: config.precision,
  required_confirmations: config.required_confirmations,
  contract_address: config.contract_address ?? '',
  address_regex: config.address_regex ?? '',
  gas_usage: toMeaningfulAmount(config.gas_usage) ?? '',
  minimum_deposit_amount: toMeaningfulAmount(config.minimum_deposit_amount) ?? '',
  minimum_withdraw_amount: toMeaningfulAmount(config.minimum_withdraw_amount) ?? '',
  withdraw_fee: toMeaningfulAmount(config.withdraw_fee) ?? '',
  aggregation_enabled: config.aggregation_enabled ?? false,
  minimum_aggregation_amount: toMeaningfulAmount(config.minimum_aggregation_amount) ?? '',
  gas_topup_amount: toMeaningfulAmount(config.gas_topup_amount) ?? '',
  native_reserve_amount: toMeaningfulAmount(config.native_reserve_amount) ?? '',
  hot_balance_ceiling: toMeaningfulAmount(config.hot_balance_ceiling) ?? '',
  admin_approval_threshold_amount: toMeaningfulAmount(config.admin_approval_threshold_amount) ?? '',
  explorer_transaction_url_template: config.explorer_transaction_url_template ?? '',
  explorer_address_url_template: config.explorer_address_url_template ?? '',
  status_type: config.status_type,
  withdraw_status_type: config.withdraw_status_type,
  deposit_status_type: config.deposit_status_type,
});
