import type {
  CurrencyType,
  NotificationType,
  CampaignActionType,
  CampaignStatusType,
  GiftCodeVariantType,
  CampaignAudienceType,
  CreateStaticGiftCodeCampaignOutputDTOV1,
  CreateUniqueGiftCodeCampaignOutputDTOV1,
  UnresolvedAudienceRowOutputDTOV1,
  BodyMarketingCreateStaticGiftCodeCampaign,
  CreateUniqueGiftCodeCampaignRestInputDTOV1,
} from '@/api/generated/api';

import { toRialByCurrency, normalizeAndTrimDecimal } from '@/utils/number';

/**
 * Amounts are sent as decimal strings, never numbers: a rial value is the toman
 * value ×10, which is exactly where a JS number starts losing precision.
 */
const toAmountString = (value: number | string | null | undefined): string | null =>
  value == null || value === '' ? null : normalizeAndTrimDecimal(String(value));

// ----------------------------------------------------------------------------- //
// Static campaign — one shared code, sent as multipart because the SPECIFIC
// audience carries a CSV of users.

export interface MappedCreateStaticGiftCodeCampaignInput {
  code: string;
  variantType: GiftCodeVariantType;
  currencyType: CurrencyType;
  rewardAmount: number | string;
  usageLimitAmount: number | string;
  startAt: string;
  endAt: string;
  status: CampaignStatusType;
  audienceType: CampaignAudienceType;
  /** Required for SOCIAL, must stay empty for NORMAL. */
  equivalentCode?: string | null;
  conditionActionType?: CampaignActionType | null;
  notificationType?: NotificationType | null;
  /** Required when `audienceType` is UTM. */
  utmCampaign?: string | null;
  sponsorUserId?: string | null;
  /** Required when `audienceType` is SPECIFIC. */
  audienceFile?: Blob | null;
}

export const mapCreateStaticGiftCodeCampaignInput = (
  input: MappedCreateStaticGiftCodeCampaignInput
): BodyMarketingCreateStaticGiftCodeCampaign => ({
  code: input.code,
  variant_type: input.variantType,
  currency_type: input.currencyType,
  // Both amounts follow the campaign currency → toman→rial only for IRR.
  reward_amount: toRialByCurrency(toAmountString(input.rewardAmount), input.currencyType) ?? '',
  usage_limit_amount:
    toRialByCurrency(toAmountString(input.usageLimitAmount), input.currencyType) ?? '',
  started_at: input.startAt,
  ended_at: input.endAt,
  status_type: input.status,
  audience_type: input.audienceType,
  equivalent_code: input.equivalentCode ?? null,
  condition_action_type: input.conditionActionType ?? null,
  notification_type: input.notificationType ?? null,
  utm_campaign: input.utmCampaign ?? null,
  sponsor_user_uuid: input.sponsorUserId ?? null,
  audience_file: input.audienceFile ?? null,
});

export interface MappedUnresolvedAudienceRow {
  rowNumber: number;
  userId: string | null;
  phoneNumber: string | null;
  reason: string;
}

const mapUnresolvedAudienceRow = (
  row: UnresolvedAudienceRowOutputDTOV1
): MappedUnresolvedAudienceRow => ({
  rowNumber: row.row_number,
  userId: row.user_uuid ?? null,
  phoneNumber: row.phone_number ?? null,
  reason: row.reason,
});

export interface MappedCreateStaticGiftCodeCampaign {
  id: string;
  unresolvedAudienceRows: MappedUnresolvedAudienceRow[];
}

export const mapCreateStaticGiftCodeCampaign = (
  output: CreateStaticGiftCodeCampaignOutputDTOV1
): MappedCreateStaticGiftCodeCampaign => ({
  id: output.campaign_uuid,
  unresolvedAudienceRows: output.unresolved_audience_rows?.map(mapUnresolvedAudienceRow) ?? [],
});

// ----------------------------------------------------------------------------- //
// Unique campaign — a batch of one-time codes, so no code text and no audience.

export interface MappedCreateUniqueGiftCodeCampaignInput {
  currencyType: CurrencyType;
  rewardAmount: number | string;
  codeCount: number;
  usageLimitAmount: number | string;
  startAt: string;
  endAt: string;
  status: CampaignStatusType;
  conditionActionType?: CampaignActionType | null;
  notificationType?: NotificationType | null;
  sponsorUserId?: string | null;
}

export const mapCreateUniqueGiftCodeCampaignInput = (
  input: MappedCreateUniqueGiftCodeCampaignInput
): CreateUniqueGiftCodeCampaignRestInputDTOV1 => ({
  currency_type: input.currencyType,
  // Both amounts follow the campaign currency → toman→rial only for IRR.
  reward_amount: toRialByCurrency(toAmountString(input.rewardAmount), input.currencyType) ?? '',
  code_count: input.codeCount,
  usage_limit_amount:
    toRialByCurrency(toAmountString(input.usageLimitAmount), input.currencyType) ?? '',
  started_at: input.startAt,
  ended_at: input.endAt,
  status_type: input.status,
  condition_action_type: input.conditionActionType ?? null,
  notification_type: input.notificationType ?? null,
  sponsor_user_uuid: input.sponsorUserId ?? null,
});

export interface MappedCreateUniqueGiftCodeCampaign {
  id: string;
  codeCount: number;
  /** `CODE_COUNT_EXCEEDS_USAGE_BUDGET` when the batch can outspend its budget. */
  warning: string | null;
}

export const mapCreateUniqueGiftCodeCampaign = (
  output: CreateUniqueGiftCodeCampaignOutputDTOV1
): MappedCreateUniqueGiftCodeCampaign => ({
  id: output.campaign_uuid,
  codeCount: output.code_count,
  warning: output.warning ?? null,
});
