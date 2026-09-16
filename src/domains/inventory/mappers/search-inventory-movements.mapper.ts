import type { DateInput } from '@/utils/date';
import type { AmountPrecisionMeta } from '@/utils/number';
import type { SortDirection } from '@mui/material';
import type {
  OtcExportInventoryMovementsCsvParams,
  OTCProviderInventoryMovementOutputDTOV1,
  OtcSearchOtcProviderInventoryMovementsParams,
} from '@/api/generated/api';

import {
  CurrencyType,
  SearchOTCProviderInventoryMovementsSortColumnsType,
  TradeSideType,
} from '@/api/generated/api';
import { toApiDateTime } from '@/utils/date';
import { formatAmountByCurrency, rialToToman } from '@/utils/number';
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
  const { provider_name, currency_type, movement_type, side_type, date_from, date_to } =
    mapSearchInventoryMovementsInput(input);

  return { provider_name, currency_type, movement_type, side_type, date_from, date_to };
};

// ----------------------------------------------------------------------------- //

export type MappedInventoryMovement = ReturnType<typeof mapInventoryMovement>;

/** The currencies config's metas by code — for the USDT value, which is not in the row's currency. */
type MetaByCode = Partial<Record<string, AmountPrecisionMeta>>;

/** A decimal string without its sign — the side already says which way it went. */
const unsigned = <T extends string | null | undefined>(value: T) =>
  (value?.trim().replace(/^[-+]/, '') ?? value) as T;

export const mapInventoryMovement = (
  row: OTCProviderInventoryMovementOutputDTOV1,
  metaByCode?: MetaByCode
) => {
  // Keyed by the always-present currency code, never the nullable meta: with no
  // meta a crypto amount would otherwise be taken for rial and lose its decimals.
  const amount = (value: string) =>
    formatAmountByCurrency(value, row.currency_type, row.currency_meta);

  return {
    ...row,
    signed_amount: amount(row.signed_amount),
    // Unit prices are always rial, whatever the movement's currency.
    unit_price: rialToToman(row.unit_price),
    // Movements recorded before the api sent a side get the platform's side from
    // the sign: stock coming in was bought, stock going out was sold.
    side_type:
      row.side_type ??
      (row.signed_amount.trim().startsWith('-') ? TradeSideType.SELL : TradeSideType.BUY),
    value_in_irr: formatAmountByCurrency(unsigned(row.value_in_irr), CurrencyType.IRR),
    value_in_usdt: formatAmountByCurrency(
      unsigned(row.value_in_usdt),
      CurrencyType.USDT,
      metaByCode?.[CurrencyType.USDT]
    ),
    /** Derived, no api counterpart: the amount without its sign. */
    volume: amount(unsigned(row.signed_amount)),
  };
};
