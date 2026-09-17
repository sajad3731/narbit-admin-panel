import type { PlatformBankVsWalletBalanceComparisonOutputDTOV1 } from '@/api/generated/api';
import type { AmountPrecisionMeta } from '@/utils/number';

import { formatAmountByCurrency, percent } from '@/utils/number';

export type MappedPlatformBankVsWalletBalanceComparison = ReturnType<
  typeof mapPlatformBankVsWalletBalanceComparison
>;

// Rial → toman for IRR, the currency's precision otherwise; the response embeds no meta.
export const mapPlatformBankVsWalletBalanceComparison = (
  data: PlatformBankVsWalletBalanceComparisonOutputDTOV1,
  meta?: AmountPrecisionMeta | null
) => {
  const amount = (value: string) => formatAmountByCurrency(value, data.currency_type, meta);

  return {
    ...data,
    bank_balance_total: amount(data.bank_balance_total),
    wallet_balance_total: amount(data.wallet_balance_total),
    difference: amount(data.difference),
    difference_percent:
      data.difference_percent == null ? null : percent(data.difference_percent, 2, true),
  };
};
