import type {
  KYCLevelType,
  UserSummaryOutputDTOV1,
  VerificationStatusType,
  UserActivationStatusType,
} from 'src/api/generated/api';

export interface MappedSearchUsers {
  id: string;
  fullName: string;
  mobile: string;
  nationalCode: string | null;
  level: KYCLevelType;
  status: UserActivationStatusType;
  email: string | null;
  emailVerification: VerificationStatusType | null;
  registeredAt: string;
}

type MapSearchUsersFn = (user: UserSummaryOutputDTOV1) => MappedSearchUsers;

export const mapSearchUsers: MapSearchUsersFn = (user) => ({
  id: user.user_uuid,
  fullName: `${user.first_name || ''} ${user.last_name || ''}`,
  mobile: user.phone_number,
  nationalCode: user.national_code,
  level: user.kyc_level_type,
  status: user.status_type,
  email: user.email,
  emailVerification: user.email_verification_status_type,
  registeredAt: user.created_at,
});
