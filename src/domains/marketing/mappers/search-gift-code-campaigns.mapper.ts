import type {
  GiftCodeCampaignListItemOutputDTOV1,
  GiftCodeCampaignSortFieldType,
  MarketingSearchGiftCodeCampaignsParams,
} from '@/api/generated/api';
import type { SortDirection } from '@mui/material';

import { formatByCurrenciesObject } from '@/utils/number';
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
 * The search params, with sorting taken from the table instead: `orderBy` is a
 * column id out of `sortFieldMapper` and `order` is MUI's direction, neither of
 * which the API's own `sort_field` / `sort_order` values would describe.
 */
export type MappedSearchGiftCodeCampaignsInput = Omit<
  MarketingSearchGiftCodeCampaignsParams,
  'sort_field' | 'sort_order'
> & {
  orderBy?: string;
  order?: SortDirection;
};

export const mapSearchGiftCodeCampaignsInput = ({
  orderBy,
  order,
  ...params
}: MappedSearchGiftCodeCampaignsInput): MarketingSearchGiftCodeCampaignsParams => ({
  ...params,
  page: tablePageCorrection(params.page),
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
  // All three amounts are in the campaign currency → rial→toman only for IRR.
  reward_amount: formatByCurrenciesObject(campaign.reward_amount, campaign.currency_type) ?? '0',
  usage_limit_amount:
    formatByCurrenciesObject(campaign.usage_limit_amount, campaign.currency_type) ?? '0',
  used_amount: formatByCurrenciesObject(campaign.used_amount, campaign.currency_type) ?? '0',
});
