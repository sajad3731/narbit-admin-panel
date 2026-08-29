import type { DateInput } from '@/utils/date';
import type { SortDirection } from '@mui/material';
import type {
  ManualTransferListItemOutputDTOV1,
  ManualTransferSortFieldType,
  MarketingSearchManualTransfersParams,
} from '@/api/generated/api';

import dayjs from 'dayjs';

import { addPhoneCountryPrefix, formatByCurrenciesMeta } from '@/utils/number';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

/** The range pickers hold a dayjs; the endpoint takes an ISO string. */
const toApiDateTime = (value: DateInput): string | null => {
  if (!value) return null;

  const date = dayjs(value);
  return date.isValid() ? date.toISOString() : null;
};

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
  created_at_from: toApiDateTime(created_at_from),
  created_at_to: toApiDateTime(created_at_to),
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
  // Every amount on the row is in the transfer's own currency, so all three are
  // cut to the precision that travels with it.
  amount_per_recipient: formatByCurrenciesMeta(
    transfer.amount_per_recipient,
    transfer.currency_type_meta
  ),
  total_amount: formatByCurrenciesMeta(transfer.total_amount, transfer.currency_type_meta),
  max_total_amount: formatByCurrenciesMeta(transfer.max_total_amount, transfer.currency_type_meta),
});
