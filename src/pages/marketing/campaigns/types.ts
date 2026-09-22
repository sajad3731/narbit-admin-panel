/**
 * How the reward is earned, the way the form asks it.
 *
 * The API takes one `target_number` — `0` pays out on every referral, `N` pays
 * out only once the referrer reaches N. The design asks that as a choice plus a
 * count, so this enum exists for the form state alone; `toTargetNumber` folds
 * the answer back down.
 */
export const CampaignRewardMode = {
  PER_USER: 'PER_USER',
  INVITE_TARGET: 'INVITE_TARGET',
} as const;

export type CampaignRewardMode = (typeof CampaignRewardMode)[keyof typeof CampaignRewardMode];

/** Collapses the form's mode + count into the single number the API accepts. */
export const toTargetNumber = (mode: CampaignRewardMode, count: number | string | ''): number =>
  mode === CampaignRewardMode.INVITE_TARGET ? Number(count) : 0;
