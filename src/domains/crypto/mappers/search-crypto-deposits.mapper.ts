import type {
  CryptoSearchDepositsParams,
  DepositOutputDTOV1,
  SearchDepositsSortColumnsType,
} from '@/api/generated/api';
import type { MappedCurrencies } from '@/domains/currencies/mapper/currencies.mappers';
import type { SortDirection } from '@mui/material';

import { formatAmountByCurrency, rialToToman } from '@/utils/number';
import { cleanEmptyParams } from '@/utils/params';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

// ----------------------------------------------------------------------------- //

export interface MappedSearchCryptoDepositsInput extends Omit<
  CryptoSearchDepositsParams,
  'page' | 'page_size' | 'sort_column' | 'sort_order'
> {
  page?: number;
  rowsPerPage?: number;
  /**
   * Sorting is the one place the API keys are not kept: every table in the panel
   * speaks `orderBy`/`order`, and that is what `useTableSearchParams` hands over.
   * The column names themselves are still the API's own.
   */
  orderBy?: SearchDepositsSortColumnsType;
  order?: SortDirection;
}

export const mapSearchCryptoDepositsInput = ({
  page,
  rowsPerPage,
  orderBy,
  order,
  ...input
}: MappedSearchCryptoDepositsInput): CryptoSearchDepositsParams =>
  // A filter nobody set is left out of the query string entirely.
  cleanEmptyParams({
    page: tablePageCorrection(page),
    page_size: rowsPerPage,
    sort_column: orderBy,
    sort_order: order ? sortOrderCorrection(order, true) : undefined,
    ...input,
  });

// ----------------------------------------------------------------------------- //

export type MappedCryptoDeposit = ReturnType<typeof mapCryptoDeposit>;

export const mapCryptoDeposit = (
  deposit: DepositOutputDTOV1,
  /** Precision lives in the currencies config, not on the row itself. */
  metaByCode?: MappedCurrencies['metaByCode']
) => ({
  ...deposit,
  id: deposit.crypto_deposit_uuid,
  // The amount keeps its own key and stays a decimal string — it is cut to the
  // currency's precision when the config knows it, and otherwise only loses the
  // padding zeros the backend stores it with.
  amount: formatAmountByCurrency(
    deposit.amount,
    deposit.currency_type,
    metaByCode?.[deposit.currency_type]
  ),
  // The backend keeps rial; the panel shows toman everywhere. The key is kept as
  // the API names it so the row still maps one to one onto the DTO.
  value_in_irr: rialToToman(deposit.value_in_irr),
  // The row carries only a currency code, so the logo and names are looked up
  // once here — under the key the DTOs that do embed them already use.
  currency_meta: metaByCode?.[deposit.currency_type],
});
