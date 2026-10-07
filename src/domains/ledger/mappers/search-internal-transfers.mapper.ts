import type {
  InternalTransferDetailOutputDTO,
  LedgerSearchInternalTransfersParams,
  SearchInternalTransfersSortColumnsType,
} from '@/api/generated/api';
import type { DateInput } from '@/utils/date';
import type { SortDirection } from '@mui/material';

import { toApiDateTime } from '@/utils/date';

import { formatAmountByCurrency } from '@/utils/number';
import { cleanEmptyParams } from '@/utils/params';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

// ----------------------------------------------------------------------------- //

export interface MappedSearchInternalTransfersInput extends Omit<
  LedgerSearchInternalTransfersParams,
  'page' | 'page_size' | 'sort_column' | 'sort_order' | 'created_at_from' | 'created_at_to'
> {
  /** Picker values; the mapper turns them into the API's date-time bounds. */
  created_at_from?: DateInput;
  created_at_to?: DateInput;
  page?: number;
  rowsPerPage?: number;
  /**
   * Sorting is the one place the API keys are not kept: every table in the panel
   * speaks `orderBy`/`order`, and that is what `useTableSearchParams` hands over.
   * The column names themselves are still the API's own.
   */
  orderBy?: SearchInternalTransfersSortColumnsType;
  order?: SortDirection;
}

export const mapSearchInternalTransfersInput = ({
  page,
  rowsPerPage,
  orderBy,
  order,
  created_at_from,
  created_at_to,
  ...input
}: MappedSearchInternalTransfersInput): LedgerSearchInternalTransfersParams =>
  // A filter nobody set is left out of the query string entirely.
  cleanEmptyParams({
    page: tablePageCorrection(page),
    page_size: rowsPerPage,
    sort_column: orderBy,
    sort_order: order ? sortOrderCorrection(order, true) : undefined,
    ...input,
    // A picked day covers the whole of it, from midnight to its last moment.
    created_at_from: toApiDateTime(created_at_from, 'start'),
    created_at_to: toApiDateTime(created_at_to, 'end'),
  });

// ----------------------------------------------------------------------------- //

export type MappedInternalTransfer = ReturnType<typeof mapInternalTransfer>;

export const mapInternalTransfer = (transfer: InternalTransferDetailOutputDTO) => ({
  ...transfer,
  id: transfer.internal_transfer_uuid,
  // The row travels with its own currency meta, precision included, so the cut
  // needs no lookup — and it stays on the string, never through `Number()`.
  amount: formatAmountByCurrency(transfer.amount, transfer.currency.code, transfer.currency),
});
