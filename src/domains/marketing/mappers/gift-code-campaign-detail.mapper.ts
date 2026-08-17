import type {
  CampaignType,
  CurrencyType,
  GiftCodeType,
  NotificationType,
  GiftCodeStatusType,
  CampaignActionType,
  CampaignStatusType,
  GiftCodeVariantType,
  CampaignAudienceType,
  GiftCodeCampaignDetailOutputDTOV1,
} from '@/api/generated/api';

import { formatByCurrenciesObject } from '@/utils/number';

// ----------------------------------------------------------------------------- //

export interface MappedGiftCodeCampaignDetail {
  id: string;
  name: string;
  description: string | null;
  campaignType: CampaignType;
  giftCodeType: GiftCodeType;
  variantType: GiftCodeVariantType | null;
  code: string | null;
  equivalentCode: string | null;
  giftCodeId: string | null;
  giftCodeStatus: GiftCodeStatusType | null;
  status: CampaignStatusType;
  currencyType: CurrencyType;
  /** Display amounts — rial values arrive from the API and are shown as toman. */
  rewardAmount: string;
  usageLimitAmount: string;
  usedAmount: string;
  derivedMaxRedemptions: number;
  codeCount: number;
  redeemedCodeCount: number;
  startAt: string;
  endAt: string;
  conditionActionType: CampaignActionType | null;
  notificationType: NotificationType | null;
  audienceType: CampaignAudienceType;
  utmCampaign: string | null;
  audienceCount: number;
  sponsorUserId: string;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
}

export const mapGiftCodeCampaignDetail = (
  campaign: GiftCodeCampaignDetailOutputDTOV1
): MappedGiftCodeCampaignDetail => ({
  id: campaign.campaign_uuid,
  name: campaign.name,
  description: campaign.description ?? null,
  campaignType: campaign.campaign_type,
  giftCodeType: campaign.gift_code_type,
  variantType: campaign.variant_type ?? null,
  code: campaign.code ?? null,
  equivalentCode: campaign.equivalent_code ?? null,
  giftCodeId: campaign.gift_code_uuid ?? null,
  giftCodeStatus: campaign.gift_code_status_type ?? null,
  status: campaign.status_type,
  currencyType: campaign.currency_type,
  // All three amounts are in the campaign currency → rial→toman only for IRR.
  rewardAmount: formatByCurrenciesObject(campaign.reward_amount, campaign.currency_type) ?? '0',
  usageLimitAmount:
    formatByCurrenciesObject(campaign.usage_limit_amount, campaign.currency_type) ?? '0',
  usedAmount: formatByCurrenciesObject(campaign.used_amount, campaign.currency_type) ?? '0',
  derivedMaxRedemptions: campaign.derived_max_redemptions,
  codeCount: campaign.code_count,
  redeemedCodeCount: campaign.redeemed_code_count,
  startAt: campaign.started_at,
  endAt: campaign.ended_at,
  conditionActionType: campaign.condition_action_type ?? null,
  notificationType: campaign.notification_type ?? null,
  audienceType: campaign.audience_type,
  utmCampaign: campaign.utm_campaign ?? null,
  audienceCount: campaign.audience_count,
  sponsorUserId: campaign.sponsor_user_uuid,
  createdAt: campaign.created_at,
  updatedAt: campaign.updated_at,
  createdByAdmin: campaign.created_by_admin ?? null,
  updatedByAdmin: campaign.updated_by_admin ?? null,
});
