import type { GetUserReferralSummaryOutputDTOV1 } from '@/api/generated/api';

import { removePhoneCountryPrefix, rialToToman } from '@/utils/number';

// ----------------------------------------------------------------------------- //

/**
 * The total names no currency, so it is the platform default: rial on the wire,
 * shown as toman — `total_bonus_received` keeps its name and carries toman from here.
 */
export const mapUserReferralSummary = ({
  referrer,
  ...summary
}: GetUserReferralSummaryOutputDTOV1): GetUserReferralSummaryOutputDTOV1 => ({
  ...summary,
  total_bonus_received: rialToToman(summary.total_bonus_received),
  referrer: referrer && {
    ...referrer,
    phone_number: referrer.phone_number && removePhoneCountryPrefix(referrer.phone_number),
  },
});
