import type { CreateNetworkCurrencyConfigRestInputDTOV1 } from '@/api/generated/api';

import { cleanEmptyParams } from '@/utils/params';

import { toOptionalContractAddress } from '../network-currencies.rules';

// ================================================================= //

/**
 * The form holds every amount as a raw string, and holds an untouched optional
 * amount as `''` — the empty ones are dropped from the payload on the way out.
 */
export interface MappedCreateNetworkCurrencyConfigInput extends Omit<
  CreateNetworkCurrencyConfigRestInputDTOV1,
  | 'gas_usage'
  | 'minimum_deposit_amount'
  | 'minimum_withdraw_amount'
  | 'withdraw_fee'
  | 'minimum_aggregation_amount'
  | 'gas_topup_amount'
  | 'native_reserve_amount'
> {
  gas_usage?: string;
  minimum_deposit_amount: string;
  minimum_withdraw_amount?: string;
  withdraw_fee?: string;
  minimum_aggregation_amount?: string;
  gas_topup_amount?: string;
  native_reserve_amount?: string;
}

export const mapCreateNetworkCurrencyConfigInput = ({
  contract_address,
  ...input
}: MappedCreateNetworkCurrencyConfigInput): CreateNetworkCurrencyConfigRestInputDTOV1 =>
  ({
    // An input the admin left blank is dropped rather than sent as `''`, so the
    // backend applies its own default instead of parsing an empty amount.
    ...cleanEmptyParams(input),
    // Kept outside the cleaning: `null` is not an empty value here, it is how a
    // config is told it has no contract, and dropping the key would say nothing.
    contract_address: toOptionalContractAddress(contract_address, input.network_currency_type),
  }) as CreateNetworkCurrencyConfigRestInputDTOV1;
