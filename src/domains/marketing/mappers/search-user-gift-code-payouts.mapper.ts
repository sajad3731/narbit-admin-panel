import type { SortDirection } from '@mui/material';
import type {
  CampaignPayoutStatusType,
  GiftCodePayoutSortFieldType,
  MarketingSearchUserGiftCodePayoutsParams,
  UserGiftCodePayoutOutputDTOV1,
} from '@/api/generated/api';

import { formatAmountByCurrency, rialToToman } from '@/utils/number';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

// ----------------------------------------------------------------------------- //

export interface MappedSearchUserGiftCodePayoutsInput {
  page?: number;
  rowsPerPage?: number;
  orderBy?: string;
  order?: SortDirection;
  status_types?: CampaignPayoutStatusType[] | null;
}

/** Only the table's own paging/sorting shape is translated; nothing else moves. */
export const mapSearchUserGiftCodePayoutsInput = (
  input: MappedSearchUserGiftCodePayoutsInput
): MarketingSearchUserGiftCodePayoutsParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  sort_field: input.orderBy as GiftCodePayoutSortFieldType | undefined,
  sort_order: input.order !== undefined ? sortOrderCorrection(input.order, true) : undefined,
  status_types: input.status_types,
});

// ----------------------------------------------------------------------------- //

/**
 * A gift-code payout of one user, keyed by `id`, with the amounts in display
 * units.  `value_in_irr` keeps its name; the value is shown as toman.
 */
export type MappedUserGiftCodePayout = Omit<
  UserGiftCodePayoutOutputDTOV1,
  'campaign_payout_uuid'
> & { id: string };

export const mapUserGiftCodePayout = ({
  campaign_payout_uuid,
  ...payout
}: UserGiftCodePayoutOutputDTOV1): MappedUserGiftCodePayout => ({
  ...payout,
  id: campaign_payout_uuid,
  // Formatted by the payout's own currency code, with the meta it carries, so a
  // crypto payout keeps its decimals and an IRR one reads in whole toman.
  amount: formatAmountByCurrency(payout.amount, payout.currency_type, payout.currency_type_meta),
  // `value_in_irr` is always rial, whatever the payout currency is — the payout
  // currency's meta says nothing about it, so it is only converted to toman.
  value_in_irr: rialToToman(payout.value_in_irr),
});
