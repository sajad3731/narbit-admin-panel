import type {
  GiftCodeCampaignListItemOutputDTOV1,
  GiftCodeCampaignSortFieldType,
  MarketingSearchGiftCodeCampaignsParams,
} from '@/api/generated/api';
import type { SortDirection } from '@mui/material';

import { formatAmountByCurrency } from '@/utils/number';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

// ----------------------------------------------------------------------------- //

const sortFieldMapper: Partial<Record<string, GiftCodeCampaignSortFieldType>> = {
  createdAt: 'created_at',
  startAt: 'started_at',
  endAt: 'ended_at',
  name: 'name',
  usedAmount: 'used_amount',
};

/**
 * Only the table-mechanics keys are renamed; the filters (`search`,
 * `gift_code_types`, `variant_types`, `status_types`, …) pass straight through.
 * `orderBy` is a column id out of `sortFieldMapper` and `order` is MUI's
 * direction, neither of which the API's own `sort_field` / `sort_order` values
 * would describe.
 */
export type MappedSearchGiftCodeCampaignsInput = Omit<
  MarketingSearchGiftCodeCampaignsParams,
  'page_size' | 'sort_field' | 'sort_order'
> & {
  rowsPerPage?: number;
  orderBy?: string;
  order?: SortDirection;
};

export const mapSearchGiftCodeCampaignsInput = ({
  rowsPerPage,
  orderBy,
  order,
  ...params
}: MappedSearchGiftCodeCampaignsInput): MarketingSearchGiftCodeCampaignsParams => ({
  ...params,
  page: tablePageCorrection(params.page),
  page_size: rowsPerPage,
  sort_field: orderBy ? sortFieldMapper[orderBy] : undefined,
  sort_order: order !== undefined ? sortOrderCorrection(order, true) : undefined,
});

// ----------------------------------------------------------------------------- //

/** A campaign row, keyed by `id` — the amounts are in display units. */
export type MappedGiftCodeCampaign = Omit<GiftCodeCampaignListItemOutputDTOV1, 'campaign_uuid'> & {
  id: string;
};

export const mapGiftCodeCampaign = ({
  campaign_uuid,
  ...campaign
}: GiftCodeCampaignListItemOutputDTOV1): MappedGiftCodeCampaign => ({
  ...campaign,
  id: campaign_uuid,
  // All three amounts are in the campaign currency, formatted by its code →
  // rial→toman only for IRR, any other currency keeps its decimals. The row
  // carries that currency's own meta, so the precision the amounts are cut to
  // comes from the value itself rather than from a separate config read.
  reward_amount: formatAmountByCurrency(
    campaign.reward_amount,
    campaign.currency_type,
    campaign.currency_type_meta
  ),
  usage_limit_amount: formatAmountByCurrency(
    campaign.usage_limit_amount,
    campaign.currency_type,
    campaign.currency_type_meta
  ),
  used_amount: formatAmountByCurrency(
    campaign.used_amount,
    campaign.currency_type,
    campaign.currency_type_meta
  ),
});
