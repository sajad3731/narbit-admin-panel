import type { DateInput } from '@/utils/date';
import type { SortDirection } from '@mui/material';
import type {
  ManualTransferListItemOutputDTOV1,
  ManualTransferSortFieldType,
  MarketingSearchManualTransfersParams,
} from '@/api/generated/api';

import { toApiDateTime } from '@/utils/date';
import { addPhoneCountryPrefix, formatAmountByCurrency } from '@/utils/number';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

// ----------------------------------------------------------------------------- //

const sortFieldMapper: Partial<Record<string, ManualTransferSortFieldType>> = {
  createdAt: 'created_at',
  title: 'title',
  totalAmount: 'total_amount',
  recipientCount: 'recipient_count',
  amountPerRecipient: 'amount_per_recipient',
};

/**
 * Only the table-mechanics keys are renamed and the searched phone number is
 * put back into the shape the backend stores it in. Every filter the toolbar
 * owns (`search`, `currency_types`, `manual_transfer_types`, …) is already
 * named after its query parameter and passes straight through.
 */
export type MappedSearchManualTransfersInput = Omit<
  MarketingSearchManualTransfersParams,
  'page_size' | 'sort_field' | 'sort_order' | 'created_at_from' | 'created_at_to'
> & {
  rowsPerPage?: number;
  orderBy?: string;
  order?: SortDirection;
  /** Whatever the range picker holds — a dayjs, or nothing at all. */
  created_at_from?: DateInput;
  created_at_to?: DateInput;
};

export const mapSearchManualTransfersInput = ({
  rowsPerPage,
  orderBy,
  order,
  created_at_from,
  created_at_to,
  ...params
}: MappedSearchManualTransfersInput): MarketingSearchManualTransfersParams => ({
  ...params,
  // Both ends are inclusive and the picker only offers whole days, so the range
  // runs from midnight of the first day to the last moment of the last.
  created_at_from: toApiDateTime(created_at_from, 'start'),
  created_at_to: toApiDateTime(created_at_to, 'end'),
  page: tablePageCorrection(params.page),
  page_size: rowsPerPage,
  sort_field: orderBy ? sortFieldMapper[orderBy] : undefined,
  sort_order: order !== undefined ? sortOrderCorrection(order, true) : undefined,
  // The admin types a local number; the backend matches on the stored one.
  recipient_phone_number: addPhoneCountryPrefix(params.recipient_phone_number),
});

// ----------------------------------------------------------------------------- //

/** A transfer row, keyed by `id`, with the amounts in display units. */
export type MappedManualTransfer = Omit<
  ManualTransferListItemOutputDTOV1,
  'manual_transfer_uuid'
> & { id: string };

export const mapManualTransfer = ({
  manual_transfer_uuid,
  ...transfer
}: ManualTransferListItemOutputDTOV1): MappedManualTransfer => ({
  ...transfer,
  id: manual_transfer_uuid,
  // Every amount on the row is in the transfer's own currency, formatted by its
  // code and cut to the precision that travels with it (whole toman for IRR).
  amount_per_recipient: formatAmountByCurrency(
    transfer.amount_per_recipient,
    transfer.currency_type,
    transfer.currency_type_meta
  ),
  total_amount: formatAmountByCurrency(
    transfer.total_amount,
    transfer.currency_type,
    transfer.currency_type_meta
  ),
  max_total_amount: formatAmountByCurrency(
    transfer.max_total_amount,
    transfer.currency_type,
    transfer.currency_type_meta
  ),
});
