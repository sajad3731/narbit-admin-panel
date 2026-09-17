import type {
  CurrencyType,
  UpdateOTCProviderInventoryConfigRestInputDTOV1,
} from '@/api/generated/api';

import { percent, toRialByCurrency } from '@/utils/number';

/** An emptied threshold field clears the threshold; the form holds a percent, the API a rate. */
const threshold = (value: number | string | null | undefined) =>
  value === '' || value == null ? null : percent(value);

export const mapUpdateInventoryConfigInput = (
  input: UpdateOTCProviderInventoryConfigRestInputDTOV1,
  currencyType: CurrencyType
): UpdateOTCProviderInventoryConfigRestInputDTOV1 => ({
  ...input,
  // The desired balance is in the config's currency — entered as toman for IRR.
  desired_balance: toRialByCurrency(input.desired_balance, currencyType),
  warn_deviation_percent: threshold(input.warn_deviation_percent),
  alert_deviation_percent: threshold(input.alert_deviation_percent),
});
