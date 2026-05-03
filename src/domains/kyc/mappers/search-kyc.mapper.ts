import type { SortDirection } from '@mui/material';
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
  order?: SortDirection;
  userId?: string | null;
  phone?: string | null;
  nationalCode?: string | null;
  nationalCardStatus?: KYCAssessStatusType | null | undefined;
  commitmentDocumentStatus?: KYCAssessStatusType | null;
}

export const mapSearchKycInput = (
  input: MappedSearchKycInput
): SearchKycRequestsApiV1AdminKycRequestsGetParams => ({
  page: input.page ? input.page + 1 : 1,
  page_size: input.rowsPerPage,
  sort_column: input.orderBy,
  sort_order: input.order ? (input.order === 'asc' ? 'ASCENDING' : 'DESCENDING') : undefined,
  user_uuid: input.userId,
  phone_number: input.phone,
  national_code: input.nationalCode,
  national_card_assess_type: input.nationalCardStatus,
  consent_document_assess_type: input.commitmentDocumentStatus,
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
  nationalCardStatus?: KYCRequestStatusType | null;
  commitmentStatus?: KYCRequestStatusType | null;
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
  nationalCardStatus: kyc.national_card_assess_type,
  commitmentStatus: kyc.consent_document_assess_type,
});
