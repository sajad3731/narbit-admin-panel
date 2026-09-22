import type { SearchReferralCampaignPayoutsItemOutputDTO } from '@/api/generated/api';

import { addPhoneCountryPrefix, removePhoneCountryPrefix } from '@/utils/number';

// ----------------------------------------------------------------------------- //

/**
 * The endpoint's one text filter is an ILIKE over the user's full name and phone
 * number, and it matches against the stored `+98…` form. A number typed the
 * local way (`09…`) is put into that form; anything else — a name, or a fragment
 * taken from the middle of a number — is searched for as it was typed.
 */
export const toReferralCampaignPayoutsSearch = (search?: string | null) =>
  search && /^0\d*$/.test(search) ? addPhoneCountryPrefix(search) : search || undefined;

// ----------------------------------------------------------------------------- //

export type MappedReferralCampaignPayout = ReturnType<typeof mapReferralCampaignPayout>;

/**
 * One line of a campaign's user list. The row carries who was paid and when,
 * with no amount of its own, so only the phone number changes on the way in —
 * back from the stored `+98…` form to the `09…` one the panel shows.
 */
export const mapReferralCampaignPayout = (item: SearchReferralCampaignPayoutsItemOutputDTO) => ({
  ...item,
  phone_number: removePhoneCountryPrefix(item.phone_number),
});
