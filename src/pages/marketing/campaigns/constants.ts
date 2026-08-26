import { CampaignKind, CampaignRewardMode } from './types';

/** Options for the two selects that decide what the rest of the form asks for. */
export const CAMPAIGN_KIND = Object.values(CampaignKind).map((value) => ({
  value,
  label: `campaign.kinds.${value}`,
}));

export const CAMPAIGN_REWARD_MODE = Object.values(CampaignRewardMode).map((value) => ({
  value,
  label: `campaign.reward-modes.${value}`,
}));
