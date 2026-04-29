import type {
  KYCRequestStatusType,
  GetUserKYCOutputDTOV1,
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
  requestStatus?: string | null;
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
  requestStatus: input.request_status_type,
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

export const mapSearchKyc = (kyc: GetUserKYCOutputDTOV1): MappedSearchKyc => ({
  id: kyc.user_uuid,
  fullName: kyc.address,
  firstName: kyc.address,
  lastName: kyc.address,
  phone: kyc.address,
  nationalCode: kyc.address,
  requestDate: kyc.address,
  nationalCardFile: kyc.national_card_file,
  commitmentFile: kyc.consent_document_file,
  requestStatus: kyc.request_status_type,
});
