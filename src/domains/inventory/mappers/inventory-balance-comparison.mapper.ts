import type { CurrencyInventoryBalanceComparisonOutputDTOV1 } from '@/api/generated/api';
import type { AmountPrecisionMeta } from '@/utils/number';

import { formatAmountByCurrency, percent } from '@/utils/number';

export type MappedInventoryBalanceComparison = ReturnType<typeof mapInventoryBalanceComparison>;

// The response carries no currency meta, so the precision comes from the currencies config.
export const mapInventoryBalanceComparison = (
  data: CurrencyInventoryBalanceComparisonOutputDTOV1,
  meta?: AmountPrecisionMeta | null
) => {
  const amount = (value: string) => formatAmountByCurrency(value, data.currency_type, meta);

  return {
    ...data,
    current_balance_total: amount(data.current_balance_total),
    desired_balance_total: amount(data.desired_balance_total),
    difference: amount(data.difference),
    difference_percent:
      data.difference_percent == null ? null : percent(data.difference_percent, 2, true),
  };
};
