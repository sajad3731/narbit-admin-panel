import { CampaignAudienceType } from '@/api/generated/api';

/**
 * Audience, the way the create form asks for it.
 *
 * The API takes one flat `CampaignAudienceType`, but the design asks the
 * question in two steps — pick a group, then narrow it — because the narrowing
 * choice is what decides whether a UTM name or a CSV of users is needed. These
 * enums exist only for that two-step form state; everything crossing the
 * network goes through the converters below.
 */
export const GiftAudienceGroup = {
  ALL: 'ALL',
  NEW: 'NEW',
  EXISTING: 'EXISTING',
} as const;

export type GiftAudienceGroup = (typeof GiftAudienceGroup)[keyof typeof GiftAudienceGroup];

export const GiftNewUserScope = {
  ALL_NEW: 'ALL_NEW',
  UTM_CAMPAIGN: 'UTM_CAMPAIGN',
} as const;

export type GiftNewUserScope = (typeof GiftNewUserScope)[keyof typeof GiftNewUserScope];

export const GiftExistingUserScope = {
  ALL_EXISTING: 'ALL_EXISTING',
  SPECIFIC: 'SPECIFIC',
} as const;

export type GiftExistingUserScope =
  (typeof GiftExistingUserScope)[keyof typeof GiftExistingUserScope];

/** Collapses the form's group + scope into the single enum the API accepts. */
export const toCampaignAudienceType = (
  group: GiftAudienceGroup,
  newUserScope: GiftNewUserScope | '',
  existingUserScope: GiftExistingUserScope | ''
): CampaignAudienceType => {
  if (group === GiftAudienceGroup.NEW) {
    return newUserScope === GiftNewUserScope.UTM_CAMPAIGN
      ? CampaignAudienceType.UTM
      : CampaignAudienceType.ALL_NEW;
  }
  if (group === GiftAudienceGroup.EXISTING) {
    return existingUserScope === GiftExistingUserScope.SPECIFIC
      ? CampaignAudienceType.SPECIFIC
      : CampaignAudienceType.ALL_OLD;
  }
  return CampaignAudienceType.ALL;
};

/** The label a campaign's audience reads as in the table — the narrowest one that applies. */
export const audienceLabelKey = (audience: CampaignAudienceType): string =>
  `gift.audience-types.${audience}`;
