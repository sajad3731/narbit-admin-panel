import type { DateInput } from '@/utils/date';
import type { SortDirection } from '@mui/material';
import type {
  OtcExportInventoryMovementsCsvParams,
  OTCProviderInventoryMovementOutputDTOV1,
  OtcSearchOtcProviderInventoryMovementsParams,
} from '@/api/generated/api';

import {
  SearchOTCProviderInventoryMovementsSortColumnsType,
  TradeSideType,
} from '@/api/generated/api';
import { toApiDateTime } from '@/utils/date';
import {
  formatAmountByCurrency,
  isIrrCurrency,
  multiplyDecimalStrings,
  rialToToman,
} from '@/utils/number';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

// ----------------------------------------------------------------------------- //

/**
 * Only the table-mechanics keys are renamed. Every filter the toolbar owns is
 * already named after its query parameter and passes straight through.
 */
export type MappedSearchInventoryMovementsInput = Omit<
  OtcSearchOtcProviderInventoryMovementsParams,
  'page_size' | 'sort_column' | 'sort_order' | 'date_from' | 'date_to'
> & {
  rowsPerPage?: number;
  orderBy?: string;
  order?: SortDirection;
  /** Whatever the date pickers hold. */
  date_from?: DateInput;
  date_to?: DateInput;
};

const isSortColumn = (
  column?: string
): column is SearchOTCProviderInventoryMovementsSortColumnsType =>
  !!column && column in SearchOTCProviderInventoryMovementsSortColumnsType;

export const mapSearchInventoryMovementsInput = ({
  rowsPerPage,
  orderBy,
  order,
  date_from,
  date_to,
  ...params
}: MappedSearchInventoryMovementsInput): OtcSearchOtcProviderInventoryMovementsParams => ({
  ...params,
  // The pickers only offer whole days, so the range runs from midnight of the
  // first day to the last moment of the last.
  date_from: toApiDateTime(date_from, 'start'),
  date_to: toApiDateTime(date_to, 'end'),
  page: tablePageCorrection(params.page),
  page_size: rowsPerPage,
  sort_column: isSortColumn(orderBy) ? orderBy : undefined,
  sort_order: order !== undefined ? sortOrderCorrection(order, true) : undefined,
});

/** The export takes the list's filters and no page — it is every matching movement. */
export const mapExportInventoryMovementsInput = (
  input: MappedSearchInventoryMovementsInput
): OtcExportInventoryMovementsCsvParams => {
  const { provider_name, currency_type, movement_type, date_from, date_to } =
    mapSearchInventoryMovementsInput(input);

  return { provider_name, currency_type, movement_type, date_from, date_to };
};

// ----------------------------------------------------------------------------- //

export type MappedInventoryMovement = ReturnType<typeof mapInventoryMovement>;

export const mapInventoryMovement = (row: OTCProviderInventoryMovementOutputDTOV1) => {
  const signed = row.signed_amount.trim();
  const unsigned = signed.replace(/^[-+]/, '');
  // Keyed by the always-present currency code, never the nullable meta: with no
  // meta a crypto amount would otherwise be taken for rial and lose its decimals.
  const amount = (value: string) =>
    formatAmountByCurrency(value, row.currency_type, row.currency_meta);

  return {
    ...row,
    signed_amount: amount(row.signed_amount),
    // Unit prices are always rial, whatever the movement's currency.
    unit_price: rialToToman(row.unit_price),
    // Derived, no api counterpart. The platform's side of the movement: stock
    // coming in was bought, stock going out was sold.
    side: signed.startsWith('-') ? TradeSideType.SELL : TradeSideType.BUY,
    /** The amount without its sign — `side` already says which way it went. */
    volume: amount(unsigned),
    /** What it came to in toman: volume × unit price on the raw strings. A toman movement is money already. */
    total:
      row.unit_price == null || isIrrCurrency(row.currency_type)
        ? null
        : rialToToman(multiplyDecimalStrings(unsigned, row.unit_price)),
  };
};
