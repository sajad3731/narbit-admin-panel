import type {
  CampaignListItemOutputDTOV1,
  CampaignSortFieldType,
  MarketingSearchCampaignsParams,
} from '@/api/generated/api';
import type { SortDirection } from '@mui/material';

import { formatAmountByCurrency } from '@/utils/number';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

// ----------------------------------------------------------------------------- //

/**
 * Only the table-mechanics keys are renamed; the filters (`name`,
 * `campaign_types`, `status_types`, `audience_types`, the date bounds, …) pass
 * straight through. `orderBy` is a column id out of `sortFieldMapper` and
 * `order` is MUI's direction, neither of which the API's own `sort_field` /
 * `sort_order` values would describe.
 */
export type MappedSearchCampaignsInput = Omit<
  MarketingSearchCampaignsParams,
  'page_size' | 'sort_field' | 'sort_order'
> & {
  rowsPerPage?: number;
  orderBy?: CampaignSortFieldType;
  order?: SortDirection;
};

export const mapSearchCampaignsInput = ({
  rowsPerPage,
  orderBy,
  order,
  ...params
}: MappedSearchCampaignsInput): MarketingSearchCampaignsParams => ({
  ...params,
  page: tablePageCorrection(params.page),
  page_size: rowsPerPage,
  sort_field: orderBy,
  sort_order: order !== undefined ? sortOrderCorrection(order, true) : undefined,
});

// ----------------------------------------------------------------------------- //

/** A campaign row, keyed by `id` — the budget is in display units. */
export type MappedCampaign = Omit<CampaignListItemOutputDTOV1, 'campaign_uuid'> & {
  id: string;
};

export const mapCampaign = ({
  campaign_uuid,
  ...campaign
}: CampaignListItemOutputDTOV1): MappedCampaign => ({
  ...campaign,
  id: campaign_uuid,
  // The budget is in the campaign currency, formatted by its code → rial→toman
  // only for IRR, any other currency keeps its decimals. The row carries that
  // currency's own meta, so the precision the amount is cut to comes from the
  // value itself rather than from a separate config read.
  usage_limit_amount: formatAmountByCurrency(
    campaign.usage_limit_amount,
    campaign.currency_type,
    campaign.currency_type_meta
  ),
});
