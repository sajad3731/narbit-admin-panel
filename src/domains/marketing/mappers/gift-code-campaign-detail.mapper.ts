import type { GiftCodeCampaignDetailOutputDTOV1 } from '@/api/generated/api';

import { formatAmountByMeta } from '@/utils/number';

// ----------------------------------------------------------------------------- //

/** The campaign, keyed by `id` — the amounts are in display units. */
export type MappedGiftCodeCampaignDetail = Omit<
  GiftCodeCampaignDetailOutputDTOV1,
  'campaign_uuid'
> & { id: string };

export const mapGiftCodeCampaignDetail = ({
  campaign_uuid,
  ...campaign
}: GiftCodeCampaignDetailOutputDTOV1): MappedGiftCodeCampaignDetail => ({
  ...campaign,
  id: campaign_uuid,
  // All three amounts are in the campaign currency → rial→toman only for IRR.
  // The campaign carries that currency's own meta, so the precision the amounts
  // are cut to comes from the value itself rather than from a separate config read.
  reward_amount: formatAmountByMeta(campaign.reward_amount, campaign.currency_type_meta),
  usage_limit_amount: formatAmountByMeta(campaign.usage_limit_amount, campaign.currency_type_meta),
  used_amount: formatAmountByMeta(campaign.used_amount, campaign.currency_type_meta),
});
