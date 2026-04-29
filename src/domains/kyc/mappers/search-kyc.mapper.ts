import type {
  KYCAssessStatusType,
  KYCRequestStatusType,
  KYCRequestOutputDTOV1,
  AdminFileReferenceOutputDTOV1,
  SearchKycRequestsApiV1AdminKycRequestsGetParams,
} from 'src/api/generated/api';

export interface MappedSearchKycInput {
  page?: number;
  rowsPerPage?: number;
  orderBy?: string;
  order?: string;
  userId?: string | null;
  phone?: string | null;
  nationalCode?: string | null;
  nationalCardStatus?: KYCAssessStatusType | null | undefined;
  commitmentDocumentStatus?: KYCAssessStatusType | null;
}

export const mapSearchKycInput = (
  input: SearchKycRequestsApiV1AdminKycRequestsGetParams
): MappedSearchKycInput => ({
  page: input.page,
  rowsPerPage: input.page_size,
  orderBy: input.sort_column,
  order: input.sort_order,
  userId: input.user_uuid,
  phone: input.phone_number,
  nationalCode: input.national_code,
  nationalCardStatus: input.national_card_assess_type,
  commitmentDocumentStatus: input.consent_document_assess_type,
});

// ----------------------------------------------------------------------------- //

export interface MappedSearchKyc {
  id: string;
  fullName: string | null;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  nationalCode: string | null;
  requestDate: string | null;
  nationalCardFile?: AdminFileReferenceOutputDTOV1 | null;
  commitmentFile?: AdminFileReferenceOutputDTOV1 | null;
  requestStatus?: KYCRequestStatusType | null;
}

export const mapSearchKyc = (kyc: KYCRequestOutputDTOV1): MappedSearchKyc => ({
  id: kyc.user_uuid,
  fullName: `${kyc.first_name} ${kyc.last_name}`,
  firstName: kyc.first_name,
  lastName: kyc.last_name,
  phone: kyc.phone_number,
  nationalCode: kyc.national_code,
  requestDate: kyc.created_at,
  nationalCardFile: kyc.national_card_file,
  commitmentFile: kyc.consent_document_file,
  requestStatus: kyc.request_status_type,
});
