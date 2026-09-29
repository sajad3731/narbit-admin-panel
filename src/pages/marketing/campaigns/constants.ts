import type { NotificationType } from '@/api/generated/api';

import { CampaignType } from '@/api/generated/api';

import { CampaignRewardMode } from './types';

/**
 * Curated, not the whole enum: `CampaignType` also has `GIFT_CODE`, but a
 * gift-code campaign is created on the gift-codes page, against its own
 * endpoints — this form only knows how to describe a referral one.
 */
export const CAMPAIGN_TYPE = [
  { value: CampaignType.REFERRAL, label: `campaign.types.${CampaignType.REFERRAL}` },
];

export const CAMPAIGN_REWARD_MODE = Object.values(CampaignRewardMode).map((value) => ({
  value,
  label: `campaign.reward-modes.${value}`,
}));

/**
 * Curated as well — `NotificationType` carries every system event, and only the
 * campaign reward one is an announcement a campaign can make.
 */
export const CAMPAIGN_NOTIFICATION_TYPE: { value: NotificationType; label: string }[] = [
  { value: 'CAMPAIGN_REWARD_RECEIVED', label: 'notification-types.CAMPAIGN_REWARD_RECEIVED' },
];
