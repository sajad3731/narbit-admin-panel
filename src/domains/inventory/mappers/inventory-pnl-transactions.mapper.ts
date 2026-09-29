import type { DateInput } from '@/utils/date';
import type { AmountPrecisionMeta } from '@/utils/number';
import type {
  OtcExportInventoryPnlTransactionsCsvParams,
  OtcGetInventoryPnlTransactionsParams,
  SearchInventoryPnlTransactionsOutputDTOV1,
  TradeSideType,
} from '@/api/generated/api';

import dayjs from 'dayjs';

import { toApiDateTime } from '@/utils/date';
import { formatAmountByCurrency, rialToToman } from '@/utils/number';

// ----------------------------------------------------------------------------- //

/**
 * The filters as the form holds them: the period as picked days, and one side
 * or none — the api takes a list of sides.
 */
export type MappedInventoryPnlTransactionsInput = Omit<
  OtcGetInventoryPnlTransactionsParams,
  'period_from' | 'period_to' | 'side_types'
> & {
  period_from?: DateInput;
  period_to?: DateInput;
  side_types?: TradeSideType | null;
};

export const mapInventoryPnlTransactionsInput = ({
  period_from,
  period_to,
  side_types,
  ...params
}: MappedInventoryPnlTransactionsInput): OtcGetInventoryPnlTransactionsParams &
  OtcExportInventoryPnlTransactionsCsvParams => ({
  ...params,
  period_from: toApiDateTime(period_from, 'start'),
  // The end is exclusive, so the last picked day runs up to the next midnight.
  period_to: period_to ? toApiDateTime(dayjs(period_to).add(1, 'day'), 'start') : null,
  side_types: side_types ? [side_types] : null,
});

// ----------------------------------------------------------------------------- //

/** The currencies config's metas by code — the rows embed none of their own. */
type MetaByCode = Partial<Record<string, AmountPrecisionMeta>>;

export type MappedInventoryPnlTransactions = ReturnType<typeof mapInventoryPnlTransactions>;
export type MappedInventoryPnlTransaction = MappedInventoryPnlTransactions['items'][number];

export const mapInventoryPnlTransactions = (
  data: SearchInventoryPnlTransactionsOutputDTOV1,
  metaByCode?: MetaByCode
) => ({
  ...data,
  // Prices and P&L are rial, whatever the row's currency.
  total_profit_or_loss: rialToToman(data.total_profit_or_loss),
  items: data.items.map((row) => ({
    ...row,
    settlement_amount: formatAmountByCurrency(
      row.settlement_amount,
      row.currency_type,
      metaByCode?.[row.currency_type]
    ),
    settlement_price: rialToToman(row.settlement_price),
    loss_limit_price: rialToToman(row.loss_limit_price),
    profit_or_loss_amount: rialToToman(row.profit_or_loss_amount),
  })),
});
