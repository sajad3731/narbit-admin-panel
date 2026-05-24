import type { SortDirection } from '@mui/material';
import type {
  FilePurposeType,
  KYCAssessStatusType,
  KYCRequestStatusType,
  KYCRequestOutputDTOV1,
  AdminFileReferenceOutputDTOV1,
  SearchKYCRequestsSortColumnsType,
  SearchKycRequestsApiV1AdminKycRequestsGetParams,
} from 'src/api/generated/api';

import { fullNameCreator } from 'src/utils/fullname-creator';
import { sortOrderCorrection, tablePageCorrection } from 'src/utils/table-utils';
import { addPhoneCountryPrefix, removePhoneCountryPrefix } from 'src/utils/format-number';

const searchMapper: Partial<Record<keyof MappedSearchKyc, SearchKYCRequestsSortColumnsType>> = {
  createdAt: 'created_at',
};

export interface MappedSearchKycInput {
  page?: number;
  rowsPerPage?: number;
  orderBy?: keyof MappedSearchKyc;
  order?: SortDirection;
  userId?: string | null;
  fullName?: string | null;
  phone?: string | null;
  nationalCode?: string | null;
  nationalCardAssessType?: KYCAssessStatusType | null;
  consentDocumentAssessType?: KYCAssessStatusType | null | undefined;
  requestStatus?: KYCAssessStatusType | null;
}

export const mapSearchKycInput = (
  input: MappedSearchKycInput
): SearchKycRequestsApiV1AdminKycRequestsGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  sort_column: input.orderBy ? searchMapper[input.orderBy] : undefined,
  sort_order: input.order !== undefined ? sortOrderCorrection(input.order, true) : undefined,
  user_uuid: input.userId,
  full_name: input.fullName,
  phone_number: addPhoneCountryPrefix(input.phone),
  national_code: input.nationalCode,
  national_card_assess_type: input.nationalCardAssessType,
  consent_document_assess_type: input.consentDocumentAssessType,
  request_status_type: input.requestStatus,
});

// ----------------------------------------------------------------------------- //

export interface MappedSearchKyc {
  id: string;
  fullName: string | null;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  nationalCode: string | null;
  createdAt: string | null;
  nationalCardFile: {
    id: string;
    name: string;
    path: string;
    isSecured: boolean;
    purpose: FilePurposeType;
    url: string;
  } | null;
  commitmentFile: MappedSearchKyc['nationalCardFile'] | null;
  requestStatus?: KYCRequestStatusType | null;
  nationalCardStatus?: KYCRequestStatusType | null;
  commitmentStatus?: KYCRequestStatusType | null;
}

const fileMapper = (file: AdminFileReferenceOutputDTOV1) => ({
  id: file.file_uuid,
  name: file.file_name,
  path: file.path,
  isSecured: file.is_secured,
  purpose: file.purpose_type,
  url: file.url,
});

export const mapSearchKyc = (kyc: KYCRequestOutputDTOV1): MappedSearchKyc => ({
  id: kyc.user_uuid,
  fullName: fullNameCreator(kyc.first_name, kyc.last_name),
  firstName: kyc.first_name,
  lastName: kyc.last_name,
  phone: removePhoneCountryPrefix(kyc.phone_number),
  nationalCode: kyc.national_code,
  createdAt: kyc.created_at,
  nationalCardFile: kyc.national_card_file ? fileMapper(kyc.national_card_file) : null,
  commitmentFile: kyc.consent_document_file ? fileMapper(kyc.consent_document_file) : null,
  requestStatus: kyc.request_status_type,
  nationalCardStatus: kyc.national_card_assess_type,
  commitmentStatus: kyc.consent_document_assess_type,
});
