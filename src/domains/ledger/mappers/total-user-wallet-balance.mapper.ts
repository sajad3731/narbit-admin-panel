import type { TotalUserWalletBalanceOutputDTOV1 } from '@/api/generated/api';
import type { AmountPrecisionMeta } from '@/utils/number';

import { formatAmountByCurrency } from '@/utils/number';

export type MappedTotalUserWalletBalance = ReturnType<typeof mapTotalUserWalletBalance>;

// The response carries no currency meta, so the precision comes from the currencies config.
export const mapTotalUserWalletBalance = (
  data: TotalUserWalletBalanceOutputDTOV1,
  meta?: AmountPrecisionMeta | null
) => ({
  ...data,
  total_balance: formatAmountByCurrency(data.total_balance, data.currency_type, meta),
});
