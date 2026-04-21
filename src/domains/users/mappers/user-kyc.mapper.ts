import type {
  KYCAssessStatusType,
  KYCRequestStatusType,
  GetUserKYCOutputDTOV1,
  AdminFileReferenceOutputDTOV1,
} from 'src/api/generated/api';

export interface MappedKyc {
  userId: string;
  nationalCode: string | null;
  birthdate: string | null;
  postalCode: string | null;
  address: string | null;
  extraAddress: string | null;
  landlineNumber: string | null;
  phoneVerified: boolean;
  nationalCardType: KYCAssessStatusType | null;
  consentDocumentType: KYCAssessStatusType | null;
  nationalCardFile?: AdminFileReferenceOutputDTOV1 | null;
  consentDocumentFile?: AdminFileReferenceOutputDTOV1 | null;
  requestStatusType: KYCRequestStatusType | null;
  createdAt: string;
  updatedAt: string;
}

type MapKycFn = (user: GetUserKYCOutputDTOV1) => MappedKyc;

export const kycMapper: MapKycFn = (user) => ({
  userId: user.user_uuid,
  nationalCode: user.national_code,
  birthdate: user.date_of_birth,
  postalCode: user.postal_code,
  address: user.address,
  extraAddress: user.extra_address,
  landlineNumber: user.landline_number,
  phoneVerified: user.phone_ownership_verified,
  nationalCardType: user.national_card_assess_type,
  consentDocumentType: user.consent_document_assess_type,
  nationalCardFile: user.national_card_file,
  consentDocumentFile: user.consent_document_file,
  requestStatusType: user.request_status_type,
  createdAt: user.created_at,
  updatedAt: user.updated_at,
});
