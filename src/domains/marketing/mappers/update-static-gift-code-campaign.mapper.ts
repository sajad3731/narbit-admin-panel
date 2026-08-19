import type { CurrencyType, UpdateStaticGiftCodeCampaignRestInputDTOV1 } from '@/api/generated/api';

import { toRialByCurrency, normalizeAndTrimDecimal } from '@/utils/number';

// ----------------------------------------------------------------------------- //

/**
 * The PATCH body plus the campaign's currency, which the body itself has no
 * field for — it is what decides whether `usage_limit_amount` is toman→rial.
 */
export type MappedUpdateStaticGiftCodeCampaignInput = UpdateStaticGiftCodeCampaignRestInputDTOV1 & {
  currency_type: CurrencyType;
};

export const mapUpdateStaticGiftCodeCampaignInput = ({
  currency_type,
  ...input
}: MappedUpdateStaticGiftCodeCampaignInput): UpdateStaticGiftCodeCampaignRestInputDTOV1 => ({
  ...input,
  // The budget follows the campaign currency → toman→rial only for IRR.
  usage_limit_amount: toRialByCurrency(
    input.usage_limit_amount == null || input.usage_limit_amount === ''
      ? null
      : normalizeAndTrimDecimal(String(input.usage_limit_amount)),
    currency_type
  ),
});
