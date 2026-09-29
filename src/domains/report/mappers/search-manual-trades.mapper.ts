import type {
  ManualTradeOutputDTOV1,
  ManualTradeSortFieldType,
  ReportSearchManualTradesParams,
} from '@/api/generated/api';
import type { DateInput } from '@/utils/date';
import type { SortDirection } from '@mui/material';

import { toApiDateTime } from '@/utils/date';
import {
  addPhoneCountryPrefix,
  formatAmountByCurrency,
  removePhoneCountryPrefix,
  rialToToman,
} from '@/utils/number';
import { cleanEmptyParams } from '@/utils/params';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

// ----------------------------------------------------------------------------- //

export interface MappedSearchManualTradesInput extends Omit<
  ReportSearchManualTradesParams,
  | 'page'
  | 'page_size'
  | 'sort_field'
  | 'sort_order'
  | 'search'
  | 'created_at_from'
  | 'created_at_to'
> {
  page?: number;
  rowsPerPage?: number;
  /**
   * Sorting is the one place the API keys are not kept: every table in the panel
   * speaks `orderBy`/`order`, and that is what `useTableSearchParams` hands over.
   * The field names themselves are still the API's own.
   */
  orderBy?: ManualTradeSortFieldType;
  order?: SortDirection;
  /** The phone filter, as typed in the panel (`09…`); prefixed on the way out. */
  search?: string | null;
  /** Whatever the range picker holds — a dayjs, a Date, or nothing at all. */
  created_at_from?: DateInput;
  created_at_to?: DateInput;
}

export const mapSearchManualTradesInput = ({
  page,
  rowsPerPage,
  orderBy,
  order,
  search,
  created_at_from,
  created_at_to,
  ...input
}: MappedSearchManualTradesInput): ReportSearchManualTradesParams =>
  // A filter nobody set is left out of the query string entirely.
  cleanEmptyParams({
    page: tablePageCorrection(page),
    page_size: rowsPerPage,
    sort_field: orderBy,
    sort_order: order ? sortOrderCorrection(order, true) : undefined,
    // The filter is an ILIKE on the stored number, which the backend keeps with
    // its country prefix — and it can still be partial while the admin types.
    search: addPhoneCountryPrefix(search),
    // Both ends are inclusive and the picker only offers whole days, so the
    // range runs from midnight of the first day to the last moment of the last.
    created_at_from: toApiDateTime(created_at_from, 'start'),
    created_at_to: toApiDateTime(created_at_to, 'end'),
    ...input,
  });

// ----------------------------------------------------------------------------- //

export type MappedManualTrade = ReturnType<typeof mapManualTrade>;

export const mapManualTrade = (trade: ManualTradeOutputDTOV1) => ({
  ...trade,
  id: trade.manual_trade_uuid,
  user_phone: removePhoneCountryPrefix(trade.user_phone),
  // Amounts keep their own keys and stay decimal strings; each is formatted by the
  // currency code it is denominated in — cut to that currency's precision, or
  // rial → toman in whole units for IRR — with the meta the row carries.
  base_amount: formatAmountByCurrency(
    trade.base_amount,
    trade.base_currency_type,
    trade.base_currency_meta
  ),
  quote_amount: formatAmountByCurrency(
    trade.quote_amount,
    trade.quote_currency_type,
    trade.quote_currency_meta
  ),
  // The unit price is the base priced in the quote currency, so it follows the
  // quote side — including the rial → toman step when the quote is IRR.
  unit_price: formatAmountByCurrency(
    trade.unit_price,
    trade.quote_currency_type,
    trade.quote_currency_meta
  ),
  // The backend keeps rial; the panel shows toman everywhere. The key is kept as
  // the API names it so the row still maps one to one onto the DTO.
  value_in_irr: rialToToman(trade.value_in_irr),
});
