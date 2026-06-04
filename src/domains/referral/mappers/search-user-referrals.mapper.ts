import type {
  SearchUserReferralsApiV1AdminUsersUserUuidReferralsGetParams,
  UserReferralItemOutputDTOV1,
} from 'src/api/generated/api';

import { removePhoneCountryPrefix } from 'src/utils/number';
import { tablePageCorrection } from 'src/utils/table';

export interface MappedSearchUserReferralsInput {
  page?: number;
  rowsPerPage?: number;
}

export const mapSearchUserReferralsInput = (
  input: MappedSearchUserReferralsInput
): SearchUserReferralsApiV1AdminUsersUserUuidReferralsGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
});

// ----------------------------------------------------------------------------- //

export interface MappedSearchUserReferrals {
  referralId: string;
  refereeId: string;
  refereePhone: string;
  code: string;
  date: string;
}

export const mapSearchUserReferrals = (
  referee: UserReferralItemOutputDTOV1
): MappedSearchUserReferrals => ({
  referralId: referee.user_referral_uuid,
  refereeId: referee.referee_uuid,
  refereePhone: removePhoneCountryPrefix(referee.referee_phone_number),
  code: referee.refer_code,
  date: referee.referred_at,
});
