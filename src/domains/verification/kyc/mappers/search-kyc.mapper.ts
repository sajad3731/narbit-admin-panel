import type {
  KYCRequestOutputDTOV1,
  SearchKYCRequestsSortColumnsType,
  UserSearchKycRequestsParams,
} from '@/api/generated/api';
import type { SortDirection } from '@mui/material';

import { fullNameCreator } from '@/utils/format-name';
import { addPhoneCountryPrefix, removePhoneCountryPrefix } from '@/utils/number';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

// Only the table-mechanics keys and the phone prefix are transformed; every
// filter (`full_name`, `national_code`, `kyc_flow_type`, …) passes straight
// through under its API name.
export interface MappedSearchKycInput extends Omit<
  UserSearchKycRequestsParams,
  'page' | 'page_size' | 'sort_column' | 'sort_order'
> {
  page?: number;
  rowsPerPage?: number;
  orderBy?: SearchKYCRequestsSortColumnsType;
  order?: SortDirection;
}

export const mapSearchKycInput = ({
  page,
  rowsPerPage,
  orderBy,
  order,
  phone_number,
  ...input
}: MappedSearchKycInput): UserSearchKycRequestsParams => ({
  page: tablePageCorrection(page),
  page_size: rowsPerPage,
  sort_column: orderBy,
  sort_order: order !== undefined ? sortOrderCorrection(order, true) : undefined,
  phone_number: addPhoneCountryPrefix(phone_number),
  ...input,
});

// ----------------------------------------------------------------------------- //
// Tabs
//
// Each tab is a preset over the same endpoint, so the tab → filter translation
// belongs with the rest of the input mapping rather than in the page.
// ----------------------------------------------------------------------------- //

export const KYC_TAB = {
  NEW_REQUEST: 'NEW_REQUEST',
  NATIONAL_CARD_PENDING: 'NATIONAL_CARD_PENDING',
  COMMITMENT_CARD_PENDING: 'COMMITMENT_CARD_PENDING',
  ALL_REQUEST: 'ALL_REQUEST',
} as const;

export type KycTab = (typeof KYC_TAB)[keyof typeof KYC_TAB];

type KycTabParams = Pick<
  MappedSearchKycInput,
  'national_card_assess_type' | 'consent_document_assess_type'
>;

const TAB_PARAMS: Record<KycTab, KycTabParams> = {
  NEW_REQUEST: {
    national_card_assess_type: 'PENDING',
    consent_document_assess_type: 'PENDING',
  },
  NATIONAL_CARD_PENDING: {
    national_card_assess_type: 'PENDING',
  },
  COMMITMENT_CARD_PENDING: {
    national_card_assess_type: 'APPROVED',
    consent_document_assess_type: 'PENDING',
  },
  ALL_REQUEST: {},
};

export const mapKycTabToParams = (tab: KycTab): KycTabParams => TAB_PARAMS[tab];

/**
 * The "all requests" tab is the only one that shows the full column set and the
 * extended filters — every other tab is a work queue with a single action.
 */
export const isAllRequestsTab = (tab: KycTab): boolean => tab === KYC_TAB.ALL_REQUEST;

/** Which assessment the row's action button opens, or `null` when it has none. */
export const mapKycTabToAssessTarget = (tab: KycTab): KycAssessTarget | null => {
  switch (tab) {
    case KYC_TAB.NEW_REQUEST:
    case KYC_TAB.NATIONAL_CARD_PENDING:
      return 'nationalCard';
    case KYC_TAB.COMMITMENT_CARD_PENDING:
      return 'commitment';
    default:
      return null;
  }
};

// ----------------------------------------------------------------------------- //
// Rows
// ----------------------------------------------------------------------------- //

/** The two documents an admin assesses, in the order the flow requires them. */
export type KycAssessTarget = 'nationalCard' | 'commitment';

export type MappedSearchKyc = ReturnType<typeof mapSearchKyc>;

export const mapSearchKyc = ({
  user_uuid,
  first_name,
  last_name,
  phone_number,
  ...kyc
}: KYCRequestOutputDTOV1) => ({
  id: user_uuid,
  first_name,
  last_name,
  fullName: fullNameCreator(first_name, last_name),
  phone: removePhoneCountryPrefix(phone_number),
  // Derived once here so the table and the modals share one definition of
  // "approved" / "has an image to show" instead of re-deriving it per component.
  isNationalCardApproved: kyc.national_card_assess_type === 'APPROVED',
  isCommitmentApproved: kyc.consent_document_assess_type === 'APPROVED',
  nationalCardImageUrl: kyc.national_card_file?.url ?? null,
  commitmentImageUrl: kyc.consent_document_file?.url ?? null,
  ...kyc,
});

/** The image a given assessment target is about. */
export const kycTargetImageUrl = (row: MappedSearchKyc, target: KycAssessTarget): string | null =>
  target === 'nationalCard' ? row.nationalCardImageUrl : row.commitmentImageUrl;

/**
 * The commitment can only be assessed once the national card is approved — the
 * API rejects it otherwise, so the UI blocks it up front.
 */
export const canAssessKycTarget = (row: MappedSearchKyc, target: KycAssessTarget): boolean =>
  target === 'nationalCard' || row.isNationalCardApproved;
