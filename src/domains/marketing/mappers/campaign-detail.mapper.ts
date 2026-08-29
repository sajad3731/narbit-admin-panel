import type { GetCampaignDetailOutputDTOV1 } from '@/api/generated/api';

import { formatByCurrenciesMeta } from '@/utils/number';

// ----------------------------------------------------------------------------- //

/** The campaign, keyed by `id` — the amounts are in display units. */
export type MappedCampaignDetail = Omit<GetCampaignDetailOutputDTOV1, 'campaign_uuid'> & {
  id: string;
};

export const mapCampaignDetail = ({
  campaign_uuid,
  ...campaign
}: GetCampaignDetailOutputDTOV1): MappedCampaignDetail => ({
  ...campaign,
  id: campaign_uuid,
  // Every amount is in the campaign currency → rial→toman only for IRR. The
  // campaign carries that currency's own meta, so the precision they are cut to
  // comes from the values themselves rather than from a separate config read.
  // The four optional ones stay null when the shell has no reward of that kind.
  referrer_reward_amount: formatByCurrenciesMeta(
    campaign.referrer_reward_amount,
    campaign.currency_type_meta
  ),
  referee_reward_amount: formatByCurrenciesMeta(
    campaign.referee_reward_amount,
    campaign.currency_type_meta
  ),
  reward_amount: formatByCurrenciesMeta(campaign.reward_amount, campaign.currency_type_meta),
  max_reward_amount: formatByCurrenciesMeta(
    campaign.max_reward_amount,
    campaign.currency_type_meta
  ),
  usage_limit_amount: formatByCurrenciesMeta(
    campaign.usage_limit_amount,
    campaign.currency_type_meta
  ),
  used_amount: formatByCurrenciesMeta(campaign.used_amount, campaign.currency_type_meta),
});
