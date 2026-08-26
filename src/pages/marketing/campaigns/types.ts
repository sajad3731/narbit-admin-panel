import type {
  CampaignActionType,
  CampaignAudienceType,
  CampaignStatusType,
} from '@/api/generated/api';

/**
 * Campaign shapes, as the screen asks for them. Nothing here comes from the
 * generated API yet — the endpoints for referral/volume campaigns don't exist,
 * so the enums the form needs live next to the form until they do.
 */
export const CampaignKind = {
  REFERRAL: 'REFERRAL',
  VOLUME: 'VOLUME',
} as const;

export type CampaignKind = (typeof CampaignKind)[keyof typeof CampaignKind];

/**
 * How the reward is earned: either every invited user pays out on their own,
 * or nothing pays out until the referrer reaches a fixed number of invites.
 */
export const CampaignRewardMode = {
  PER_USER: 'PER_USER',
  INVITE_TARGET: 'INVITE_TARGET',
} as const;

export type CampaignRewardMode = (typeof CampaignRewardMode)[keyof typeof CampaignRewardMode];

/** One row of the campaign list — a placeholder for the search endpoint's row. */
export interface CampaignRow {
  id: string;
  name: string;
  description?: string | null;
  campaign_type: CampaignKind;
  currency_type: string;
  started_at: string;
  ended_at: string;
  budget_limit_amount: string;
  audience_type: CampaignAudienceType;
  condition_action_type: CampaignActionType | null;
  status_type: CampaignStatusType;
}
