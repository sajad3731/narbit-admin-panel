import type {
  OtcPreviewTopupParams,
  PreviewInventoryRebalanceOutputDTOV1,
} from '@/api/generated/api';
import type { AmountPrecisionMeta } from '@/utils/number';

import { formatAmountByCurrency, rialToToman, tomanToRial, toRialByCurrency } from '@/utils/number';

/**
 * Topup and withdrawal previews take the same params, entered in display units:
 * the volume in toman for IRR (its own unit otherwise), the unit price in toman.
 */
export const mapPreviewInventoryRebalanceInput = (
  params: OtcPreviewTopupParams
): OtcPreviewTopupParams => ({
  ...params,
  volume: toRialByCurrency(params.volume, params.currency_type),
  unit_price: tomanToRial(params.unit_price),
});

export type MappedPreviewInventoryRebalance = ReturnType<typeof mapPreviewInventoryRebalance>;

export const mapPreviewInventoryRebalance = (
  data: PreviewInventoryRebalanceOutputDTOV1,
  currencyType: string | null | undefined,
  meta?: AmountPrecisionMeta | null
) => ({
  ...data,
  // Balances are in the moved currency (rial → toman for IRR, like the entered amount).
  current_balance: formatAmountByCurrency(data.current_balance, currencyType, meta),
  balance_after: formatAmountByCurrency(data.balance_after, currencyType, meta),
  // The reference price and the projected P&L are always rial, whatever the currency.
  reference_avg_price: rialToToman(data.reference_avg_price),
  projected_pnl: rialToToman(data.projected_pnl),
});
