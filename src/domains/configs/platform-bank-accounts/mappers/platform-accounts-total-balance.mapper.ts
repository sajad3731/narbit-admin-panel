import type { PlatformAccountsTotalBalanceOutputDTOV1 } from '@/api/generated/api';

import { rialToToman } from '@/utils/number';

// ----------------------------------------------------------------------------- //

export type MappedPlatformAccountsTotalBalance = ReturnType<typeof mapPlatformAccountsTotalBalance>;

// Platform bank accounts hold rial; balances are converted to toman here so the
// view renders them as-is.
export const mapPlatformAccountsTotalBalance = (data: PlatformAccountsTotalBalanceOutputDTOV1) => ({
  ...data,
  total_balance: rialToToman(data.total_balance),
  rows: data.rows.map((row) => ({ ...row, balance: rialToToman(row.balance) })),
});
