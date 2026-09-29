import type { BodyMarketingCreateCampaign } from '@/api/generated/api';

import { normalizeAndTrimDecimal, toRialByCurrency } from '@/utils/number';

/**
 * Amounts are sent as decimal strings, never numbers: a rial value is the toman
 * value ×10, which is exactly where a JS number starts losing precision.
 */
const toAmountString = (value: number | string | null | undefined): string | null =>
  value == null || value === '' ? null : normalizeAndTrimDecimal(String(value));

// ----------------------------------------------------------------------------- //
// Only the amounts are touched: they are typed in display units and the endpoint
// stores rial. Everything else goes out exactly as the form filled it in —
// multipart, because a SPECIFIC audience carries a CSV.

export const mapCreateCampaignInput = (
  input: BodyMarketingCreateCampaign
): BodyMarketingCreateCampaign => ({
  ...input,
  // All four follow the campaign currency → toman→rial only for IRR. The two
  // referral rewards stay null on a shell that doesn't pay them.
  max_reward_amount:
    toRialByCurrency(toAmountString(input.max_reward_amount), input.currency_type) ?? '',
  usage_limit_amount:
    toRialByCurrency(toAmountString(input.usage_limit_amount), input.currency_type) ?? '',
  referrer_reward: toRialByCurrency(toAmountString(input.referrer_reward), input.currency_type),
  referee_reward: toRialByCurrency(toAmountString(input.referee_reward), input.currency_type),
});
