import type { GiftCodeCampaignDetailOutputDTOV1 } from '@/api/generated/api';

import { formatByCurrenciesObject } from '@/utils/number';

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
  reward_amount: formatByCurrenciesObject(campaign.reward_amount, campaign.currency_type) ?? '0',
  usage_limit_amount:
    formatByCurrenciesObject(campaign.usage_limit_amount, campaign.currency_type) ?? '0',
  used_amount: formatByCurrenciesObject(campaign.used_amount, campaign.currency_type) ?? '0',
});
