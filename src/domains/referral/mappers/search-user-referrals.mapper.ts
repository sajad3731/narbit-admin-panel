import type {
  UserSearchUserReferralsParams,
  UserReferralItemOutputDTOV1,
} from '@/api/generated/api';

import { removePhoneCountryPrefix, rialToToman } from '@/utils/number';
import { tablePageCorrection } from '@/utils/table';

export type MappedSearchUserReferralsInput = Omit<
  UserSearchUserReferralsParams,
  'page' | 'page_size'
> & {
  page?: number;
  rowsPerPage?: number;
};

export const mapSearchUserReferralsInput = ({
  page,
  rowsPerPage,
  ...params
}: MappedSearchUserReferralsInput): UserSearchUserReferralsParams => ({
  ...params,
  page: tablePageCorrection(page),
  page_size: rowsPerPage,
});

// ----------------------------------------------------------------------------- //

/**
 * The bonus names no currency, so it is the platform default: rial on the wire,
 * shown as toman — `bonus_received` keeps its name and carries toman from here.
 */
export const mapSearchUserReferrals = (
  referee: UserReferralItemOutputDTOV1
): UserReferralItemOutputDTOV1 => ({
  ...referee,
  referee_phone_number: removePhoneCountryPrefix(referee.referee_phone_number),
  bonus_received: rialToToman(referee.bonus_received),
});
