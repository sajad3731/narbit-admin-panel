import type {
  CampaignPayoutSortFieldType,
  ReportSearchUserPayoutsParams,
  SearchUserCampaignPayoutsItemReportOutputDTO,
} from '@/api/generated/api';
import type { DateInput } from '@/utils/date';
import type { SortDirection } from '@mui/material';

import { toApiDateTime } from '@/utils/date';
import { formatAmountByCurrency, removePhoneCountryPrefix } from '@/utils/number';
import { cleanEmptyParams } from '@/utils/params';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

// ----------------------------------------------------------------------------- //

export interface MappedSearchUserPayoutsInput extends Omit<
  ReportSearchUserPayoutsParams,
  'page' | 'page_size' | 'sort_field' | 'sort_order' | 'created_at_from' | 'created_at_to'
> {
  page?: number;
  rowsPerPage?: number;
  /**
   * Sorting is the one place the API keys are not kept: every table in the panel
   * speaks `orderBy`/`order`, and that is what `useTableSearchParams` hands over.
   * The field names themselves are still the API's own.
   */
  orderBy?: CampaignPayoutSortFieldType;
  order?: SortDirection;
  /** Whatever the range picker holds — a dayjs, a Date, or nothing at all. */
  created_at_from?: DateInput;
  created_at_to?: DateInput;
}

export const mapSearchUserPayoutsInput = ({
  page,
  rowsPerPage,
  orderBy,
  order,
  created_at_from,
  created_at_to,
  ...input
}: MappedSearchUserPayoutsInput): ReportSearchUserPayoutsParams =>
  // A filter nobody set is left out of the query string entirely.
  cleanEmptyParams({
    page: tablePageCorrection(page),
    page_size: rowsPerPage,
    sort_field: orderBy,
    sort_order: order ? sortOrderCorrection(order, true) : undefined,
    // Both ends are inclusive and the picker only offers whole days, so the
    // range runs from midnight of the first day to the last moment of the last.
    created_at_from: toApiDateTime(created_at_from, 'start'),
    created_at_to: toApiDateTime(created_at_to, 'end'),
    ...input,
  });

// ----------------------------------------------------------------------------- //

export type MappedUserPayout = ReturnType<typeof mapUserPayout>;

/**
 * One campaign payout of one user. The row is the beneficiary's own, so the
 * nested `user` is the same person the panel is already open on — it is kept as
 * the API sends it, with only the stored `+98…` number brought back to `09…`.
 */
export const mapUserPayout = ({
  campaign_payout_uuid,
  ...payout
}: SearchUserCampaignPayoutsItemReportOutputDTO) => ({
  ...payout,
  id: campaign_payout_uuid,
  user: {
    ...payout.user,
    phone_number: removePhoneCountryPrefix(payout.user.phone_number),
  },
  // Formatted by the payout's own currency code, with the meta it carries, so a
  // crypto payout keeps its decimals and an IRR one reads in whole toman.
  amount: formatAmountByCurrency(payout.amount, payout.currency_type, payout.currency_meta),
});
