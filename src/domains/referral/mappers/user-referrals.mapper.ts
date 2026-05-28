import type {
  UserReferralItemOutputDTOV1,
  ListUserReferralsApiV1AdminUsersUserUuidReferralsGetParams,
} from 'src/api/generated/api';

import { tablePageCorrection } from 'src/utils/table-utils';
import { removePhoneCountryPrefix } from 'src/utils/format-number';

export interface MappedUserReferralsInput {
  page?: number;
  rowsPerPage?: number;
}

export const mapUserReferralsInput = (
  input: MappedUserReferralsInput
): ListUserReferralsApiV1AdminUsersUserUuidReferralsGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
});

// ----------------------------------------------------------------------------- //

export interface MappedUserReferrals {
  referralId: string;
  refereeId: string;
  refereePhone: string;
  code: string;
  date: string;
}

export const mapUserReferrals = (referee: UserReferralItemOutputDTOV1): MappedUserReferrals => ({
  referralId: referee.user_referral_uuid,
  refereeId: referee.referee_uuid,
  refereePhone: removePhoneCountryPrefix(referee.referee_phone_number),
  code: referee.refer_code,
  date: referee.referred_at,
});
