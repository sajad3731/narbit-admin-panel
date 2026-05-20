import type { SortDirection } from '@mui/material';
import type {
  FilePurposeType,
  KYCAssessStatusType,
  KYCRequestStatusType,
  KYCRequestOutputDTOV1,
  SearchKycRequestsApiV1AdminKycRequestsGetParams,
} from 'src/api/generated/api';

import { fullNameCreator } from 'src/utils/fullname-creator';
import { sortOrderCorrection, tablePageCorrection } from 'src/utils/table-utils';
import { addPhoneCountryPrefix, removePhoneCountryPrefix } from 'src/utils/format-number';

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
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  sort_column: input.orderBy,
  sort_order: input.order !== undefined ? sortOrderCorrection(input.order, true) : undefined,
  user_uuid: input.userId,
  phone_number: addPhoneCountryPrefix(input.phone),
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
  nationalCardFile: {
    id: string;
    name: string;
    path: string;
    isSecured: boolean;
    purpose: FilePurposeType;
    url: string;
  } | null;
  commitmentFile: {
    id: string;
    name: string;
    path: string;
    isSecured: boolean;
    purpose: FilePurposeType;
    url: string;
  } | null;
  requestStatus?: KYCRequestStatusType | null;
  nationalCardStatus?: KYCRequestStatusType | null;
  commitmentStatus?: KYCRequestStatusType | null;
}

export const mapSearchKyc = (kyc: KYCRequestOutputDTOV1): MappedSearchKyc => ({
  id: kyc.user_uuid,
  fullName: fullNameCreator(kyc.first_name, kyc.last_name),
  firstName: kyc.first_name,
  lastName: kyc.last_name,
  phone: removePhoneCountryPrefix(kyc.phone_number),
  nationalCode: kyc.national_code,
  requestDate: kyc.created_at,
  nationalCardFile: kyc.national_card_file
    ? {
        id: kyc.national_card_file?.file_uuid,
        name: kyc.national_card_file?.file_name,
        path: kyc.national_card_file?.path,
        isSecured: kyc.national_card_file?.is_secured,
        purpose: kyc.national_card_file?.purpose_type,
        url: kyc.national_card_file?.url,
      }
    : null,
  commitmentFile: kyc.consent_document_file
    ? {
        id: kyc.consent_document_file?.file_uuid,
        name: kyc.consent_document_file?.file_name,
        path: kyc.consent_document_file?.path,
        isSecured: kyc.consent_document_file?.is_secured,
        purpose: kyc.consent_document_file?.purpose_type,
        url: kyc.consent_document_file?.url,
      }
    : null,
  requestStatus: kyc.request_status_type,
  nationalCardStatus: kyc.national_card_assess_type,
  commitmentStatus: kyc.consent_document_assess_type,
});
