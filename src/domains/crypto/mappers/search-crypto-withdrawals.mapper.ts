import type {
  CryptoSearchWithdrawsParams,
  SearchWithdrawsSortColumnsType,
  WithdrawOutputDTOV1,
} from '@/api/generated/api';
import type { MappedCurrencies } from '@/domains/currencies/mapper/currencies.mappers';
import type { SortDirection } from '@mui/material';

import { toMeaningfulAmount } from '@/domains/configs/network-currencies/network-currencies.rules';
import { formatAmountByCurrency, rialToToman } from '@/utils/number';
import { cleanEmptyParams } from '@/utils/params';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

// ----------------------------------------------------------------------------- //

export interface MappedSearchCryptoWithdrawalsInput extends Omit<
  CryptoSearchWithdrawsParams,
  'page' | 'page_size' | 'sort_column' | 'sort_order'
> {
  page?: number;
  rowsPerPage?: number;
  /**
   * Sorting is the one place the API keys are not kept: every table in the panel
   * speaks `orderBy`/`order`, and that is what `useTableSearchParams` hands over.
   * The column names themselves are still the API's own.
   */
  orderBy?: SearchWithdrawsSortColumnsType;
  order?: SortDirection;
}

export const mapSearchCryptoWithdrawalsInput = ({
  page,
  rowsPerPage,
  orderBy,
  order,
  ...input
}: MappedSearchCryptoWithdrawalsInput): CryptoSearchWithdrawsParams =>
  // A filter nobody set is left out of the query string entirely.
  cleanEmptyParams({
    page: tablePageCorrection(page),
    page_size: rowsPerPage,
    sort_column: orderBy,
    sort_order: order ? sortOrderCorrection(order, true) : undefined,
    ...input,
  });

// ----------------------------------------------------------------------------- //

export type MappedCryptoWithdrawal = ReturnType<typeof mapCryptoWithdrawal>;

export const mapCryptoWithdrawal = (
  withdrawal: WithdrawOutputDTOV1,
  /** Precision lives in the currencies config, not on the row itself. */
  metaByCode?: MappedCurrencies['metaByCode']
) => ({
  ...withdrawal,
  id: withdrawal.crypto_withdraw_uuid,
  // Amounts keep their own keys and stay decimal strings — they are cut to the
  // currency's precision when the config knows it, and otherwise only lose the
  // padding zeros the backend stores them with.
  amount: formatAmountByCurrency(
    withdrawal.amount,
    withdrawal.currency_type,
    withdrawal.currency_type_meta ?? metaByCode?.[withdrawal.currency_type]
  ),
  service_fee: formatAmountByCurrency(
    withdrawal.service_fee,
    withdrawal.currency_type,
    withdrawal.currency_type_meta ?? metaByCode?.[withdrawal.currency_type]
  ),
  // Network fees are paid in the chain's own coin, which the DTO does not name —
  // no currency's precision applies to them, so they are only trimmed.
  network_estimated_fee: toMeaningfulAmount(withdrawal.network_estimated_fee) ?? '',
  network_actual_fee: toMeaningfulAmount(withdrawal.network_actual_fee),
  // The backend keeps rial; the panel shows toman everywhere. The key is kept as
  // the API names it so the row still maps one to one onto the DTO.
  value_in_irr: rialToToman(withdrawal.value_in_irr),
  // The row now embeds the currency's own meta; the currencies config is only
  // fallen back on when it does not, so the logo and names never go missing.
  currency_meta: withdrawal.currency_type_meta ?? metaByCode?.[withdrawal.currency_type],
  // What the user actually receives, as the API works it out — only cut to the
  // currency's precision here.
  final_amount: formatAmountByCurrency(
    withdrawal.final_amount,
    withdrawal.currency_type,
    withdrawal.currency_type_meta ?? metaByCode?.[withdrawal.currency_type]
  ),
});
