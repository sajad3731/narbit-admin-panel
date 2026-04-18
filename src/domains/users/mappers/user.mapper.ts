import type {
  KYCLevelType,
  UserSummaryOutputDTOV1,
  VerificationStatusType,
  UserActivationStatusType,
} from 'src/api/generated/api';

export interface MapUser {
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

export type MapUserFn = (user: UserSummaryOutputDTOV1) => MapUser;

export const mapUser: MapUserFn = (user) => ({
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
