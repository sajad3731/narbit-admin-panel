import type {
  CurrencyType,
  NotificationType,
  GiftCodeStatusType,
  CampaignStatusType,
  UpdateStaticGiftCodeCampaignRestInputDTOV1,
} from '@/api/generated/api';

import { toRialByCurrency, normalizeAndTrimDecimal } from '@/utils/number';

// ----------------------------------------------------------------------------- //

export interface MappedUpdateStaticGiftCodeCampaignInput {
  /** Campaign currency — decides whether `usageLimitAmount` is toman→rial. */
  currencyType: CurrencyType;
  startAt?: string | null;
  endAt?: string | null;
  usageLimitAmount?: number | string | null;
  status?: CampaignStatusType | null;
  notificationType?: NotificationType | null;
  giftCodeStatus?: GiftCodeStatusType | null;
}

export const mapUpdateStaticGiftCodeCampaignInput = (
  input: MappedUpdateStaticGiftCodeCampaignInput
): UpdateStaticGiftCodeCampaignRestInputDTOV1 => ({
  started_at: input.startAt ?? null,
  ended_at: input.endAt ?? null,
  // The budget follows the campaign currency → toman→rial only for IRR.
  usage_limit_amount: toRialByCurrency(
    input.usageLimitAmount == null || input.usageLimitAmount === ''
      ? null
      : normalizeAndTrimDecimal(String(input.usageLimitAmount)),
    input.currencyType
  ),
  status_type: input.status ?? null,
  notification_type: input.notificationType ?? null,
  gift_code_status_type: input.giftCodeStatus ?? null,
});
