import type { SortDirection } from '@mui/material';
import type {
  CurrencyType,
  GiftCodeType,
  GiftCodeVariantType,
  CampaignActionType,
  CampaignStatusType,
  CampaignAudienceType,
  GiftCodeCampaignSortFieldType,
  GiftCodeCampaignListItemOutputDTOV1,
  MarketingSearchGiftCodeCampaignsParams,
} from '@/api/generated/api';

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

export interface MappedSearchGiftCodeCampaignsInput {
  page?: number;
  rowsPerPage?: number;
  orderBy?: string;
  order?: SortDirection;
  /** ILIKE on the gift code or its equivalent code. */
  search?: string | null;
  giftCodeTypes?: GiftCodeType[] | null;
  variantTypes?: GiftCodeVariantType[] | null;
  statusTypes?: CampaignStatusType[] | null;
  audienceTypes?: CampaignAudienceType[] | null;
  conditionActionTypes?: CampaignActionType[] | null;
  hasCondition?: boolean | null;
  startedAtFrom?: string | null;
  startedAtTo?: string | null;
  endedAtFrom?: string | null;
  endedAtTo?: string | null;
  createdAtFrom?: string | null;
  createdAtTo?: string | null;
  createdByAdmin?: string | null;
}

export const mapSearchGiftCodeCampaignsInput = (
  input: MappedSearchGiftCodeCampaignsInput
): MarketingSearchGiftCodeCampaignsParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  sort_field: input.orderBy ? sortFieldMapper[input.orderBy] : undefined,
  sort_order: input.order !== undefined ? sortOrderCorrection(input.order, true) : undefined,
  search: input.search,
  gift_code_types: input.giftCodeTypes,
  variant_types: input.variantTypes,
  status_types: input.statusTypes,
  audience_types: input.audienceTypes,
  condition_action_types: input.conditionActionTypes,
  has_condition: input.hasCondition,
  started_at_from: input.startedAtFrom,
  started_at_to: input.startedAtTo,
  ended_at_from: input.endedAtFrom,
  ended_at_to: input.endedAtTo,
  created_at_from: input.createdAtFrom,
  created_at_to: input.createdAtTo,
  created_by_admin: input.createdByAdmin,
});

// ----------------------------------------------------------------------------- //

export interface MappedGiftCodeCampaign {
  id: string;
  name: string;
  giftCodeType: GiftCodeType;
  variantType: GiftCodeVariantType | null;
  code: string | null;
  equivalentCode: string | null;
  status: CampaignStatusType;
  audienceType: CampaignAudienceType;
  conditionActionType: CampaignActionType | null;
  currencyType: CurrencyType;
  /** Display amount — rial values arrive from the API and are shown as toman. */
  rewardAmount: string;
  usageLimitAmount: string;
  usedAmount: string;
  codeCount: number;
  startAt: string;
  endAt: string;
  createdAt: string;
  createdByAdmin: string | null;
  sponsorUserId: string;
}

export const mapGiftCodeCampaign = (
  campaign: GiftCodeCampaignListItemOutputDTOV1
): MappedGiftCodeCampaign => ({
  id: campaign.campaign_uuid,
  name: campaign.name,
  giftCodeType: campaign.gift_code_type,
  variantType: campaign.variant_type ?? null,
  code: campaign.code ?? null,
  equivalentCode: campaign.equivalent_code ?? null,
  status: campaign.status_type,
  audienceType: campaign.audience_type,
  conditionActionType: campaign.condition_action_type ?? null,
  currencyType: campaign.currency_type,
  // All three amounts are in the campaign currency → rial→toman only for IRR.
  rewardAmount: formatByCurrenciesObject(campaign.reward_amount, campaign.currency_type) ?? '0',
  usageLimitAmount:
    formatByCurrenciesObject(campaign.usage_limit_amount, campaign.currency_type) ?? '0',
  usedAmount: formatByCurrenciesObject(campaign.used_amount, campaign.currency_type) ?? '0',
  codeCount: campaign.code_count,
  startAt: campaign.started_at,
  endAt: campaign.ended_at,
  createdAt: campaign.created_at,
  createdByAdmin: campaign.created_by_admin ?? null,
  sponsorUserId: campaign.sponsor_user_uuid,
});
