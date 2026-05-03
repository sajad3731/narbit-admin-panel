import type {
  UserType,
  GenderType,
  KYCLevelType,
  GetUserOutputDTOV1,
  VerificationStatusType,
  UserActivationStatusType,
  NarbitDomainLibModelsTypesAuthTypesActivationStatusType,
} from 'src/api/generated/api';

export interface MappedUser {
  id: string;
  fullName: string | null;
  mobile: string;
  nationalCode: string | null;
  level: KYCLevelType;
  status: UserActivationStatusType;
  email: string | null;
  emailVerification: VerificationStatusType | null;
  registeredAt: string;
  firstName: string | null;
  lastName: string | null;
  birthdate: string | null;
  postalCode: string | null;
  address: string | null;
  gender: GenderType | null;
  userType: UserType;
  isDeleted: boolean;
  updatedAt: string;
  created_by_admin: string | null;
  updated_by_admin: string | null;
  twoFactor: NarbitDomainLibModelsTypesAuthTypesActivationStatusType | null;
}

type MapUserFn = (user: GetUserOutputDTOV1) => MappedUser;

export const mapUser: MapUserFn = (user) => ({
  id: user.user_uuid,
  fullName:
    !user.first_name && !user.last_name ? null : `${user.first_name || ''} ${user.last_name || ''}`,
  mobile: user.phone_number,
  nationalCode: user.national_code,
  level: user.kyc_level_type,
  status: user.status_type,
  email: user.email,
  emailVerification: user.email_verification_status_type,
  registeredAt: user.created_at,
  firstName: user.first_name,
  lastName: user.last_name,
  birthdate: user.date_of_birth,
  postalCode: user.postal_code,
  address: user.address,
  gender: user.gender_type,
  userType: user.user_type,
  isDeleted: user.is_deleted,
  updatedAt: user.updated_at,
  created_by_admin: user.created_by_admin,
  updated_by_admin: user.updated_by_admin,
  twoFactor: user.two_factor_status_type || null,
});
