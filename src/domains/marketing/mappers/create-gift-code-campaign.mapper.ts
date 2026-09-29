import type {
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
// Only the amounts are touched: they are typed in display units and the endpoint
// stores rial. Everything else goes out exactly as the form filled it in.

/** Static campaign — one shared code, multipart because SPECIFIC carries a CSV. */
export const mapCreateStaticGiftCodeCampaignInput = (
  input: BodyMarketingCreateStaticGiftCodeCampaign
): BodyMarketingCreateStaticGiftCodeCampaign => ({
  ...input,
  // Both amounts follow the campaign currency → toman→rial only for IRR.
  reward_amount: toRialByCurrency(toAmountString(input.reward_amount), input.currency_type) ?? '',
  usage_limit_amount:
    toRialByCurrency(toAmountString(input.usage_limit_amount), input.currency_type) ?? '',
});

/** Unique campaign — a batch of one-time codes, so no code text and no audience. */
export const mapCreateUniqueGiftCodeCampaignInput = (
  input: CreateUniqueGiftCodeCampaignRestInputDTOV1
): CreateUniqueGiftCodeCampaignRestInputDTOV1 => ({
  ...input,
  // Both amounts follow the campaign currency → toman→rial only for IRR.
  reward_amount: toRialByCurrency(toAmountString(input.reward_amount), input.currency_type) ?? '',
  usage_limit_amount:
    toRialByCurrency(toAmountString(input.usage_limit_amount), input.currency_type) ?? '',
});
