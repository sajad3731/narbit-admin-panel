import type { DateInput } from '@/utils/date';
import type { AmountPrecisionMeta } from '@/utils/number';
import type {
  InventoryPnlReportOutputDTOV1,
  OtcGetInventoryPnlReportParams,
} from '@/api/generated/api';

import dayjs from 'dayjs';

import { toApiDateTime } from '@/utils/date';
import { formatAmountByCurrency, rialToToman } from '@/utils/number';

// ----------------------------------------------------------------------

/** The report covers a whole period, so both ends are picked (either may still be empty). */
export type MappedInventoryPnlReportInput = {
  period_from: DateInput;
  period_to: DateInput;
};

export const mapInventoryPnlReportInput = ({
  period_from,
  period_to,
}: MappedInventoryPnlReportInput): OtcGetInventoryPnlReportParams => ({
  // Empty until both ends are picked; the hook keeps the query off in that case.
  period_from: toApiDateTime(period_from, 'start') ?? '',
  // The end is exclusive, so the last picked day runs up to the next midnight.
  period_to: period_to ? (toApiDateTime(dayjs(period_to).add(1, 'day'), 'start') ?? '') : '',
});

// ----------------------------------------------------------------------

/** The currencies config's metas by code — the rows embed none of their own. */
type MetaByCode = Partial<Record<string, AmountPrecisionMeta>>;

export type MappedInventoryPnlReport = ReturnType<typeof mapInventoryPnlReport>;
export type MappedInventoryPnlReportRow = MappedInventoryPnlReport['rows'][number];

export const mapInventoryPnlReport = (
  data: InventoryPnlReportOutputDTOV1,
  metaByCode?: MetaByCode
) => ({
  ...data,
  rows: data.rows.map((row) => ({
    ...row,
    // The matched volume is in the row's currency; the prices and P&L are rial.
    matched_volume: formatAmountByCurrency(
      row.matched_volume,
      row.currency_type,
      metaByCode?.[row.currency_type]
    ),
    sold_to_user_avg_price: rialToToman(row.sold_to_user_avg_price),
    bought_from_user_avg_price: rialToToman(row.bought_from_user_avg_price),
    matched_price_profit_or_loss: rialToToman(row.matched_price_profit_or_loss),
  })),
});
